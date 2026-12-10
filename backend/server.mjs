#!/usr/bin/env node
/**
 * FDE Studio backend.
 *
 * Kiro Crew spawns this process with PORT set and reaches it through its
 * reverse proxy at /apps/fde-studio/api/<path>; the request arrives here as
 * /api/<path>, signed with X-KiroCrew-Proxy. The process binds loopback only.
 */

import { createServer } from "node:http";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import * as kit from "./lib/kit.mjs";
import * as registry from "./lib/registry.mjs";
import * as engagement from "./lib/engagement.mjs";
import * as questions from "./lib/questions.mjs";
import { PathRefused, checkFolder, homeDir, parentWithinHome } from "./lib/paths.mjs";
import { proxySecret, verify } from "./lib/proxy-auth.mjs";

const PORT = Number(process.env.PORT || 9187);
const APP_NAME = process.env.KIROCREW_APP_NAME || "fde-studio";
const MAX_BODY = 1_000_000;

class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const locks = new Map();
/** Serialise writes to one folder so two renders never interleave. */
async function withFolderLock(dir, fn) {
  const prev = locks.get(dir) ?? Promise.resolve();
  let release;
  const next = new Promise((r) => (release = r));
  locks.set(dir, prev.then(() => next));
  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (locks.get(dir) === next) locks.delete(dir);
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new HttpError(413, "body_too_large", "Request body too large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function parseJson(buf) {
  if (!buf.length) return {};
  try {
    return JSON.parse(buf.toString("utf-8"));
  } catch {
    throw new HttpError(400, "bad_json", "Body is not valid JSON");
  }
}

function send(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(body);
}

function folder(input, opts) {
  try {
    return checkFolder(input, opts);
  } catch (e) {
    if (e instanceof PathRefused) throw new HttpError(400, e.code, e.message);
    throw e;
  }
}

function entryOr404(id) {
  const entry = registry.get(id);
  if (!entry) throw new HttpError(404, "not_found", "No such engagement");
  return entry;
}

function listFolders(dirParam) {
  const dir = dirParam ? folder(dirParam) : homeDir();
  const folders = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name.startsWith(".")) continue;
    if (dir === homeDir() && ["Library", "Applications"].includes(e.name)) continue;
    const path = join(dir, e.name);
    folders.push({
      name: e.name,
      path,
      git: existsSync(join(path, ".git")),
      engagement: engagement.isEngagementFolder(path),
    });
  }
  folders.sort((a, b) => a.name.localeCompare(b.name));
  return { dir, parent: parentWithinHome(dir), home: homeDir(), folders: folders.slice(0, 500) };
}

async function route(method, path, query, body) {
  // GET /api/catalog
  if (method === "GET" && path === "/api/catalog") return kit.catalog();

  // POST /api/preview  { intention }
  if (method === "POST" && path === "/api/preview") {
    try {
      return await kit.preview(body.intention ?? body);
    } catch (e) {
      throw new HttpError(422, "invalid_intention", e.message);
    }
  }

  // GET /api/fs?dir=
  if (method === "GET" && path === "/api/fs") return listFolders(query.get("dir"));

  // GET /api/preflight?dir=
  if (method === "GET" && path === "/api/preflight") {
    const dir = folder(query.get("dir"));
    const known = registry.findByDir(dir);
    return { ...engagement.preflight(dir), registeredId: known?.id ?? null };
  }

  // GET /api/engagements
  if (method === "GET" && path === "/api/engagements") {
    return { engagements: registry.load().map((e) => engagement.summary(e)) };
  }

  // POST /api/engagements  { dir, intention, targets, allowExisting }
  if (method === "POST" && path === "/api/engagements") {
    const dir = folder(body.dir);
    const targets = Array.isArray(body.targets) && body.targets.length ? body.targets : ["kiro"];
    if (engagement.isEngagementFolder(dir) && body.allowExisting !== true) {
      throw new HttpError(409, "engagement_exists", "This folder already holds an FDE engagement. Import it, or confirm to re-render it with the new intention.");
    }
    return withFolderLock(dir, async () => {
      let result;
      try {
        result = await kit.render(dir, body.intention ?? {}, targets);
      } catch (e) {
        throw new HttpError(422, "render_failed", e.message);
      }
      const entry = registry.upsert(dir, { targets, label: result.intention.customer });
      return { engagement: engagement.detail(entry), render: result };
    });
  }

  // POST /api/engagements/import  { dir }
  if (method === "POST" && path === "/api/engagements/import") {
    const dir = folder(body.dir);
    if (!engagement.isEngagementFolder(dir)) {
      throw new HttpError(400, "not_an_engagement", "No state/intention.json in that folder");
    }
    const entry = registry.upsert(dir, {});
    return { engagement: engagement.summary(entry) };
  }

  // POST /api/engagements/:id/session  { slotKey }  remembers the engagement's chat session
  const s = path.match(/^\/api\/engagements\/([A-Za-z0-9-]{1,64})\/session$/);
  if (s && method === "POST") {
    const entry = entryOr404(s[1]);
    const slotKey = typeof body.slotKey === "string" ? body.slotKey.trim() : "";
    if (!/^[A-Za-z0-9._:-]{1,200}$/.test(slotKey)) throw new HttpError(400, "bad_slot", "Invalid session key");
    const sessions = Array.isArray(entry.sessions) ? entry.sessions.filter((x) => x.slotKey !== slotKey) : [];
    sessions.unshift({ slotKey, title: String(body.title ?? "").slice(0, 200), at: new Date().toISOString() });
    const updated = registry.upsert(entry.dir, { sessions: sessions.slice(0, 20) });
    return { sessions: updated.sessions };
  }

  // POST /api/engagements/:id/answers  { file, sha, answers: { "<index>": "B" } }
  const a = path.match(/^\/api\/engagements\/([A-Za-z0-9-]{1,64})\/answers$/);
  if (a && method === "POST") {
    const entry = entryOr404(a[1]);
    const dir = folder(entry.dir);
    return withFolderLock(dir, async () => {
      try {
        const result = questions.writeAnswers(dir, body.file, body.sha, body.answers);
        return { ...result, questions: questions.scan(dir) };
      } catch (e) {
        if (e instanceof questions.QuestionError) {
          throw new HttpError(e.code === "file_changed" ? 409 : e.code === "not_found" ? 404 : 400, e.code, e.message);
        }
        throw e;
      }
    });
  }

  const m = path.match(/^\/api\/engagements\/([A-Za-z0-9-]{1,64})(\/rerender)?$/);
  if (m) {
    const entry = entryOr404(m[1]);
    if (!m[2] && method === "GET") return engagement.detail(entry);
    if (!m[2] && method === "DELETE") {
      registry.remove(entry.id);
      return { removed: true, filesKept: true };
    }
    if (m[2] && method === "POST") {
      const dir = folder(entry.dir);
      const targets = Array.isArray(body.targets) && body.targets.length ? body.targets : entry.targets ?? ["kiro"];
      return withFolderLock(dir, async () => {
        let result;
        try {
          result = await kit.rerender(dir, targets);
        } catch (e) {
          throw new HttpError(422, "render_failed", e.message);
        }
        const updated = registry.upsert(dir, { targets });
        return { engagement: engagement.detail(updated), render: result };
      });
    }
  }

  throw new HttpError(404, "not_found", `No route for ${method} ${path}`);
}

/** Accept both /api/... (as proxied) and /apps/<name>/api/... (direct). */
function normalisePath(pathname) {
  const prefix = `/apps/${APP_NAME}`;
  return pathname.startsWith(`${prefix}/api/`) ? pathname.slice(prefix.length) : pathname;
}

const secret = proxySecret();
if (!secret) {
  console.warn("[fde-studio] KIROCREW_PROXY_SECRET is not set; requests are not signature-checked (loopback only)");
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const path = normalisePath(url.pathname);
  try {
    if (req.method === "GET" && path === "/health") {
      return send(res, 200, { status: "ok", app: APP_NAME, kit: kit.kitInfo().version });
    }
    if (!path.startsWith("/api/")) throw new HttpError(404, "not_found", "Not found");
    const raw = await readBody(req);
    if (secret && !verify(req.headers["x-kirocrew-proxy"], req.method, req.url, raw, secret)) {
      throw new HttpError(401, "bad_signature", "Request was not signed by the gateway");
    }
    const body = req.method === "GET" || req.method === "DELETE" ? {} : parseJson(raw);
    const data = await route(req.method, path, url.searchParams, body);
    send(res, 200, data);
  } catch (e) {
    if (e instanceof HttpError) return send(res, e.status, { error: e.code, message: e.message });
    console.error("[fde-studio] unhandled", e);
    send(res, 500, { error: "internal", message: "Internal error" });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[fde-studio] backend on 127.0.0.1:${PORT}, kit ${kit.kitInfo().version}`);
});

for (const sig of ["SIGTERM", "SIGINT"]) {
  process.on(sig, () => server.close(() => process.exit(0)));
}
