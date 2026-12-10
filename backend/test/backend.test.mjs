import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import * as kit from "../lib/kit.mjs";
import * as engagement from "../lib/engagement.mjs";
import { PathRefused, checkFolder } from "../lib/paths.mjs";
import { sign, verify } from "../lib/proxy-auth.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const BACKEND = join(HERE, "..");

/** A scratch folder inside the home directory (the path policy requires one). */
function homeScratch() {
  const base = join(HERE, ".tmp");
  mkdirSync(base, { recursive: true });
  return mkdtempSync(join(base, "eng-"));
}

const KYC = {
  customer: "any-bank",
  goals: ["build", "aidlc", "responsible-ai"],
  industry: "financial-services",
  regulated: true,
  notes: "Multi-agent KYC verification on Bedrock AgentCore",
};

// The kit prints JSON audit lines on stderr; keep test output readable.
const origError = console.error;
console.error = (...a) => (typeof a[0] === "string" && a[0].includes('"level":"audit"') ? undefined : origError(...a));

test("proxy signature: valid, tampered, stale", () => {
  const secret = "s3cret";
  const ts = 1_700_000_000;
  const body = Buffer.from('{"a":1}');
  const mac = sign(secret, String(ts), "POST", "/api/preview", body);
  assert.equal(verify(`${ts}:${mac}`, "POST", "/api/preview", body, secret, ts), true);
  assert.equal(verify(`${ts}:${mac}`, "POST", "/api/preview", Buffer.from('{"a":2}'), secret, ts), false);
  assert.equal(verify(`${ts}:${mac}`, "GET", "/api/preview", body, secret, ts), false);
  assert.equal(verify(`${ts}:${mac}`, "POST", "/api/preview", body, secret, ts + 61), false);
  assert.equal(verify("garbage", "POST", "/api/preview", body, secret, ts), false);
});

test("path policy refuses home, credentials and outside-home folders", () => {
  const code = (p) => {
    try {
      checkFolder(p);
      return "ok";
    } catch (e) {
      assert.ok(e instanceof PathRefused);
      return e.code;
    }
  };
  assert.equal(code(homedir()), "home_itself");
  assert.equal(code("/etc"), "outside_home");
  assert.equal(code("relative/path"), "not_absolute");
  assert.equal(code(join(homedir(), "definitely-not-here-fde-studio")), "not_found");
  if (existsSync(join(homedir(), ".ssh"))) assert.equal(code(join(homedir(), ".ssh")), "sensitive_path");
  assert.equal(code(join(homedir(), ".kiro", "crew")), existsSync(join(homedir(), ".kiro", "crew")) ? "data_home" : "not_found");
  assert.equal(code(BACKEND), "ok");
});

test("normaliseIntention keeps known fields and expands the AIM tier", () => {
  const i = kit.normaliseIntention({ ...KYC, aimTier: 2, junk: "x", goals: ["build", "build"] });
  assert.equal(i.schemaVersion, "1");
  assert.deepEqual(i.goals, ["build"]);
  assert.deepEqual(i.aim, { business: 2, governance: 2, security: 2, overall: 2 });
  assert.equal("junk" in i, false);
});

test("catalog lists 9 programs and 6 lenses", async () => {
  const c = await kit.catalog();
  assert.equal(c.programs.length, 9);
  assert.equal(c.lenses.length, 6);
  assert.ok(c.programs.every((p) => Array.isArray(p.applicability)));
});

test("preview: regulated financial services activates 8 programs and the FS lens", async () => {
  const { resolution } = await kit.preview(KYC);
  const ids = resolution.active.map((p) => p.id).sort();
  assert.deepEqual(ids, [
    "agentpath",
    "ai-native-app-builder",
    "ai-operations",
    "ai-plc",
    "aim",
    "aws-aidlc",
    "fde-orchestration",
    "responsible-ai",
  ]);
  assert.ok(JSON.stringify(resolution.lenses).includes("financial-services-lens"));
  assert.deepEqual(resolution.inactive.map((p) => p.id), ["resilience"]);
});

test("preview: unregulated manufacturing activates 7 programs, no AI Operations", async () => {
  const { resolution } = await kit.preview({ ...KYC, customer: "acme-mfg", industry: "manufacturing", regulated: false });
  const ids = resolution.active.map((p) => p.id);
  assert.equal(ids.length, 7);
  assert.equal(ids.includes("ai-operations"), false);
  assert.ok(JSON.stringify(resolution.lenses).includes("manufacturing-lens"));
});

test("preview rejects an invalid intention", async () => {
  await assert.rejects(() => kit.preview({ customer: "x", goals: ["not-a-goal"] }));
});

test("preview leaves no intention handle behind", async () => {
  await kit.preview(KYC);
  await kit.preview(KYC);
  // A third call after many would hit the kit's session limit if handles leaked.
  for (let i = 0; i < 60; i++) await kit.preview(KYC);
});

test("render writes the harness and keeps an existing project README", async () => {
  const dir = homeScratch();
  try {
    writeFileSync(join(dir, "README.md"), "# My project\n");
    const out = await kit.render(dir, KYC, ["kiro"]);
    assert.ok(out.report.written >= 100, `wrote ${out.report.written}`);
    assert.equal(readFileSync(join(dir, "README.md"), "utf-8"), "# My project\n");
    assert.ok(kit.isKitReadme(readFileSync(join(dir, kit.FDE_README), "utf-8")));
    assert.equal(out.readme.preserved, true);
    assert.ok(existsSync(join(dir, "state", "intention.json")));
    assert.ok(existsSync(join(dir, ".kiro", "steering")));

    const d = engagement.detail({ id: "t1", dir });
    assert.equal(d.missing, false);
    assert.equal(d.customer, "any-bank");
    assert.equal(d.programs.length, 8);
    const cmds = d.steps.map((s) => s.command);
    assert.ok(cmds.includes("/aidlc-inception"), cmds.join(","));
    assert.ok(cmds.indexOf("/facilitate-working") < cmds.indexOf("/aidlc-inception"));
    assert.ok(cmds.indexOf("/aidlc-inception") < cmds.indexOf("/aidlc-operations"));
    const core = d.steps.filter((s) => s.core).map((s) => s.command);
    assert.ok(core.length >= 6 && core.length <= 10, core.join(","));
    assert.equal(d.steps.findIndex((s) => !s.core), core.length);
    assert.ok(d.exitCriteria.some((c) => c.id === "intention-loaded" && c.status === "met"));
    assert.ok(d.exitCriteria.some((c) => c.status === "open"));
    assert.ok(d.history.some((h) => h.kind === "engagement-created"));
    assert.ok(d.readme.includes("Active Programs"));

    // Re-rendering from persisted state works and stays idempotent for the README.
    const again = await kit.rerender(dir, ["kiro"]);
    assert.equal(again.intention.customer, "any-bank");
    assert.equal(readFileSync(join(dir, "README.md"), "utf-8"), "# My project\n");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("render into an empty folder lets the kit own README.md", async () => {
  const dir = homeScratch();
  try {
    const out = await kit.render(dir, KYC, ["kiro"]);
    assert.equal(out.readme.preserved, false);
    assert.ok(kit.isKitReadme(readFileSync(join(dir, "README.md"), "utf-8")));
    assert.equal(existsSync(join(dir, kit.FDE_README)), false);
    const pf = engagement.preflight(dir);
    assert.equal(pf.existingEngagement, true);
    assert.equal(pf.readme, "kit");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("exit criteria pick up AI-DLC inception artifacts", async () => {
  const dir = homeScratch();
  try {
    await kit.render(dir, KYC, ["kiro"]);
    const before = engagement.detail({ id: "t", dir }).exitCriteria.find((c) => c.id === "aidlc-inception-complete");
    assert.equal(before?.status, "open");
    mkdirSync(join(dir, "aidlc-docs", "inception", "requirements"), { recursive: true });
    writeFileSync(join(dir, "aidlc-docs", "inception", "requirements", "requirements.md"), "# R\n");
    writeFileSync(join(dir, "aidlc-docs", "aidlc-state.md"), "- [x] Requirements\n- [ ] Units\n");
    const d = engagement.detail({ id: "t", dir });
    assert.equal(d.exitCriteria.find((c) => c.id === "aidlc-inception-complete")?.status, "met");
    assert.equal(d.aidlc.activePhase, "inception");
    assert.deepEqual(d.aidlc.stages, { checked: 1, total: 2 });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

async function startServer(env) {
  const child = spawn(process.execPath, [join(BACKEND, "server.mjs")], {
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("server did not start")), 15000);
    child.stdout.on("data", (d) => {
      if (String(d).includes("backend on")) {
        clearTimeout(t);
        resolve();
      }
    });
    child.on("exit", (c) => reject(new Error(`server exited ${c}`)));
  });
  return child;
}

test("HTTP: signed requests work end to end, unsigned ones are refused", async () => {
  const port = 20000 + Math.floor(Math.random() * 20000);
  const secret = "test-secret";
  const data = mkdtempSync(join(tmpdir(), "fde-studio-data-"));
  const dir = homeScratch();
  const child = await startServer({ PORT: String(port), KIROCREW_PROXY_SECRET: secret, FDE_STUDIO_DATA_DIR: data, KIROCREW_APP_NAME: "fde-studio" });
  const call = async (method, target, body, signed = true) => {
    const raw = body === undefined ? Buffer.alloc(0) : Buffer.from(JSON.stringify(body));
    const ts = String(Math.floor(Date.now() / 1000));
    const headers = { "Content-Type": "application/json" };
    if (signed) headers["X-KiroCrew-Proxy"] = `${ts}:${sign(secret, ts, method, target, raw)}`;
    const r = await fetch(`http://127.0.0.1:${port}${target}`, { method, headers, body: raw.length ? raw : undefined });
    return { status: r.status, json: await r.json() };
  };
  try {
    assert.equal((await fetch(`http://127.0.0.1:${port}/health`)).status, 200);
    assert.equal((await call("GET", "/api/catalog", undefined, false)).status, 401);
    const cat = await call("GET", "/api/catalog");
    assert.equal(cat.status, 200);
    assert.equal(cat.json.programs.length, 9);

    const pre = await call("POST", "/api/preview", { intention: KYC });
    assert.equal(pre.status, 200);
    assert.equal(pre.json.resolution.active.length, 8);

    const refused = await call("POST", "/api/engagements", { dir: "/etc", intention: KYC });
    assert.equal(refused.status, 400);
    assert.equal(refused.json.error, "outside_home");

    const created = await call("POST", "/api/engagements", { dir, intention: KYC, targets: ["kiro"] });
    assert.equal(created.status, 200, JSON.stringify(created.json));
    const id = created.json.engagement.id;

    const dup = await call("POST", "/api/engagements", { dir, intention: KYC });
    assert.equal(dup.status, 409);

    const list = await call("GET", "/api/engagements");
    assert.equal(list.json.engagements.length, 1);
    assert.equal(list.json.engagements[0].programs.length, 8);

    const q = `/api/preflight?dir=${encodeURIComponent(dir)}`;
    const pf = await call("GET", q);
    assert.equal(pf.json.registeredId, id);

    const re = await call("POST", `/api/engagements/${id}/rerender`, {});
    assert.equal(re.status, 200, JSON.stringify(re.json));

    const del = await call("DELETE", `/api/engagements/${id}`);
    assert.equal(del.json.filesKept, true);
    assert.ok(existsSync(join(dir, "state", "intention.json")));

    const imp = await call("POST", "/api/engagements/import", { dir });
    assert.equal(imp.status, 200);
  } finally {
    child.kill("SIGTERM");
    rmSync(dir, { recursive: true, force: true });
    rmSync(data, { recursive: true, force: true });
  }
});
