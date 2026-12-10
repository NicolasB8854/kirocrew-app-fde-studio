/**
 * Read-only view of one engagement folder.
 *
 * Everything here is derived from files the kit and AI-DLC wrote: the
 * persisted intention and resolution, the append-only decision history, the
 * rendered skills (which carry the delivery commands), the exit criteria and
 * AI-DLC's own aidlc-docs tree. Studio never writes to these files.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative, sep } from "node:path";
import YAML from "yaml";
import * as questions from "./questions.mjs";

/** The newest entries of AI-DLC's audit.md, by their `## ` headings. */
function auditTail(dir, limit = 6) {
  const text = readText(join(dir, "aidlc-docs", "audit.md"), 2_000_000);
  if (!text) return [];
  const entries = [];
  let cur = null;
  for (const line of text.split("\n")) {
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) {
      cur = { title: h[1].replace(/\*\*/g, ""), ts: null, lines: [] };
      entries.push(cur);
      continue;
    }
    if (!cur) continue;
    const ts = line.match(/\*\*Timestamp\*\*\s*:\s*(.+)$/i);
    if (ts && !cur.ts) cur.ts = ts[1].trim();
    else if (line.trim() && cur.lines.length < 3) cur.lines.push(line.replace(/\*\*/g, "").trim().slice(0, 240));
  }
  return entries.slice(-limit).reverse();
}

const MAX_HISTORY = 200;
const MAX_WALK = 5000;
const SKIP_DIRS = new Set(["node_modules", ".git", "cdk.out", ".venv", "dist", "build", "__pycache__"]);

/**
 * The kit README's delivery flow: working backwards -> agent design ->
 * AI-DLC inception -> build -> RAI -> resilience -> operations. These are the
 * "core" steps; every other rendered command is listed after them.
 */
const CORE_STEPS = [
  "/facilitate-working",
  "/design-agent",
  "/aidlc-install",
  "/aidlc-inception",
  "/aidlc-sync",
  "/aidlc-construction",
  "/build-app",
  "/rai-review",
  "/map-blast-radius",
  "/aidlc-operations",
];

/** Order for the remaining commands, by where they usually fall in the flow. */
const STEP_ORDER = [
  ...CORE_STEPS,
  "/define-kpi",
  "/aim-assess",
  "/agent-design",
  "/design-hitl",
  "/rai-guardrails",
  "/scaffold-app",
  "/deploy-agent",
  "/design-degradation",
];

/** Setup and introspection commands the user rarely runs by hand. */
const HOUSEKEEPING = new Set(["/init", "/load-customer", "/orchestration", "/explain-program"]);

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch {
    return null;
  }
}

function readText(path, limit = 200_000) {
  try {
    const buf = readFileSync(path);
    return buf.subarray(0, limit).toString("utf-8");
  } catch {
    return null;
  }
}

export function isEngagementFolder(dir) {
  return existsSync(join(dir, "state", "intention.json"));
}

function readHistory(dir) {
  const text = readText(join(dir, "state", "history.jsonl"), 2_000_000);
  if (!text) return [];
  const rows = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    try {
      rows.push(JSON.parse(line));
    } catch {
      /* a torn last line is skipped, not fatal */
    }
  }
  return rows.slice(-MAX_HISTORY);
}

function readState(dir) {
  const text = readText(join(dir, "state", "current.yaml"));
  if (!text) return null;
  try {
    return YAML.parse(text);
  } catch {
    return null;
  }
}

/** Parse the YAML frontmatter block of a markdown file into a flat object. */
function frontmatter(text) {
  if (!text?.startsWith("---")) return {};
  const end = text.indexOf("\n---", 3);
  if (end < 0) return {};
  try {
    return YAML.parse(text.slice(3, end)) ?? {};
  } catch {
    return {};
  }
}

/** Delivery commands, read from the skills the kit rendered for Kiro. */
function deliverySteps(dir) {
  const skillsDir = join(dir, ".kiro", "skills");
  if (!existsSync(skillsDir)) return [];
  const steps = [];
  for (const name of readdirSync(skillsDir)) {
    const file = join(skillsDir, name, "SKILL.md");
    if (!existsSync(file)) continue;
    const fm = frontmatter(readText(file, 8000));
    const phrase = typeof fm.phrase === "string" ? fm.phrase : fm.trigger?.phrase;
    if (typeof phrase !== "string" || !phrase.startsWith("/")) continue;
    if (HOUSEKEEPING.has(phrase)) continue;
    steps.push({
      command: phrase,
      skill: name,
      skillPath: relative(dir, file),
      name: String(fm.name ?? name),
      description: String(fm.description ?? ""),
      core: CORE_STEPS.includes(phrase),
    });
  }
  const rank = (s) => {
    const i = STEP_ORDER.indexOf(s.command);
    return i < 0 ? STEP_ORDER.length : i;
  };
  steps.sort((a, b) => Number(b.core) - Number(a.core) || rank(a) - rank(b) || a.command.localeCompare(b.command));
  return steps;
}

function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") {
      if (glob[i + 1] === "*") {
        re += ".*";
        i++;
        if (glob[i + 1] === "/") i++;
      } else {
        re += "[^/]*";
      }
    } else if (c === "?") {
      re += "[^/]";
    } else if (c === "{") {
      re += "(?:";
    } else if (c === "}") {
      re += ")";
    } else if (c === ",") {
      re += "|";
    } else if (/[.+^$()|[\]\\]/.test(c)) {
      re += `\\${c}`;
    } else {
      re += c;
    }
  }
  return new RegExp(`^${re}$`);
}

/** Does any file under `dir` match `glob`? Walks only the glob's fixed prefix. */
function globExists(dir, glob) {
  const clean = glob.replace(/^\.\//, "");
  if (!/[*?{]/.test(clean)) return existsSync(join(dir, clean));
  const parts = clean.split("/");
  const fixed = [];
  for (const p of parts) {
    if (/[*?{]/.test(p)) break;
    fixed.push(p);
  }
  const base = join(dir, ...fixed);
  if (!existsSync(base)) return false;
  const re = globToRegExp(clean);
  let seen = 0;
  const stack = [base];
  while (stack.length && seen < MAX_WALK) {
    const cur = stack.pop();
    let entries;
    try {
      entries = readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      seen++;
      const full = join(cur, e.name);
      const rel = relative(dir, full).split(sep).join("/");
      if (e.isDirectory()) {
        if (!SKIP_DIRS.has(e.name)) stack.push(full);
        if (re.test(`${rel}/`)) return true;
      } else if (re.test(rel)) {
        return true;
      }
    }
  }
  return false;
}

function exitCriteria(dir, resolution) {
  const out = [];
  const seen = new Set();
  for (const p of resolution?.activePrograms ?? []) {
    for (const c of p.effectiveExitCriteria ?? []) {
      const key = `${p.id}:${c.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      let status = "manual";
      if (c.check === "artifact-exists" && typeof c.target === "string") {
        status = globExists(dir, c.target) ? "met" : "open";
      } else if (c.check === "state-matches") {
        status = "state";
      }
      out.push({ program: p.id, id: c.id, description: c.description ?? "", check: c.check, target: c.target ?? null, status });
    }
  }
  return out;
}

function countFiles(dir, limit = MAX_WALK) {
  if (!existsSync(dir)) return 0;
  let n = 0;
  const stack = [dir];
  while (stack.length && n < limit) {
    const cur = stack.pop();
    for (const e of readdirSync(cur, { withFileTypes: true })) {
      if (e.isDirectory()) stack.push(join(cur, e.name));
      else n++;
    }
  }
  return n;
}

/** AI-DLC progress from its own aidlc-docs tree. */
function aidlcProgress(dir) {
  const root = join(dir, "aidlc-docs");
  const installed =
    existsSync(join(dir, ".kiro", "steering", "aws-aidlc-rules")) ||
    existsSync(join(dir, ".aidlc-rule-details")) ||
    existsSync(join(dir, ".kiro", "aws-aidlc-rule-details"));
  const phases = ["inception", "construction", "operations"].map((phase) => ({
    phase,
    files: countFiles(join(root, phase)),
  }));
  const stateText = readText(join(root, "aidlc-state.md"));
  let checked = 0;
  let total = 0;
  let currentStage = null;
  if (stateText) {
    for (const line of stateText.split("\n")) {
      const m = line.match(/^\s*[-*]\s*\[( |x|X)\]/);
      if (m) {
        total++;
        if (m[1] !== " ") checked++;
      }
      const cs = line.match(/^\s*(?:[-*]\s*)?\**\s*current\s+(stage|phase)\s*\**\s*:\s*\**\s*(.+?)\**\s*$/i);
      if (cs && !currentStage) currentStage = cs[2].trim();
    }
  }
  const active = [...phases].reverse().find((p) => p.files > 0)?.phase ?? null;
  return {
    started: existsSync(root),
    rulesInstalled: installed,
    phases,
    activePhase: active,
    stages: { checked, total },
    currentStage,
  };
}

function lastActivity(dir) {
  let newest = 0;
  for (const p of ["state/history.jsonl", "aidlc-docs/aidlc-state.md", "aidlc-docs/audit.md"]) {
    try {
      newest = Math.max(newest, statSync(join(dir, p)).mtimeMs);
    } catch {
      /* missing files are fine */
    }
  }
  return newest ? new Date(newest).toISOString() : null;
}

/** Compact card data for the engagement list. */
export function summary(entry) {
  const dir = entry.dir;
  const present = existsSync(dir) && isEngagementFolder(dir);
  if (!present) {
    return { ...entry, folderName: basename(dir), missing: true };
  }
  const stored = readJson(join(dir, "state", "intention.json"));
  const intention = stored?.intention ?? stored ?? {};
  const resolution = readJson(join(dir, "state", "resolution.json"));
  const criteria = exitCriteria(dir, resolution);
  const aidlc = aidlcProgress(dir);
  return {
    ...entry,
    folderName: basename(dir),
    missing: false,
    customer: intention.customer ?? basename(dir),
    industry: intention.industry ?? null,
    regulated: intention.regulated ?? null,
    goals: intention.goals ?? [],
    notes: intention.notes ?? "",
    programs: (resolution?.activePrograms ?? []).map((p) => p.id),
    lenses: (resolution?.activeLenses ?? []).map((l) => (typeof l === "string" ? l : l.id ?? l.lensId)),
    criteria: {
      met: criteria.filter((c) => c.status === "met").length,
      total: criteria.filter((c) => c.status === "met" || c.status === "open").length,
    },
    aidlc: { activePhase: aidlc.activePhase, stages: aidlc.stages, currentStage: aidlc.currentStage },
    openQuestions: questions.scan(dir).open,
    lastActivity: lastActivity(dir),
  };
}

/** Everything the engagement detail page shows. */
export function detail(entry) {
  const base = summary(entry);
  if (base.missing) return base;
  const dir = entry.dir;
  const stored = readJson(join(dir, "state", "intention.json"));
  const resolution = readJson(join(dir, "state", "resolution.json"));
  const state = readState(dir);
  return {
    ...base,
    intention: stored?.intention ?? stored,
    resolution,
    currentStage: state?.currentStage ?? null,
    history: readHistory(dir),
    steps: deliverySteps(dir),
    exitCriteria: exitCriteria(dir, resolution),
    aidlc: aidlcProgress(dir),
    questions: questions.scan(dir),
    audit: auditTail(dir),
    readme: readText(join(dir, existsSync(join(dir, "FDE-README.md")) ? "FDE-README.md" : "README.md"), 60_000),
  };
}

/**
 * What a folder already holds, before Studio renders into it. Read-only.
 */
export function preflight(dir) {
  const has = (p) => existsSync(join(dir, p));
  let entries = 0;
  try {
    entries = readdirSync(dir).length;
  } catch {
    /* unreadable folders report zero */
  }
  const readme = readText(join(dir, "README.md"), 20_000);
  const kitReadme = typeof readme === "string" && readme.includes("fde_get_engagement_context");
  return {
    dir,
    folderName: basename(dir),
    empty: entries === 0,
    git: has(".git"),
    kiroDir: has(".kiro"),
    steering: has(".kiro/steering"),
    existingEngagement: isEngagementFolder(dir),
    aidlcDocs: has("aidlc-docs"),
    readme: readme === null ? "none" : kitReadme ? "kit" : "project",
  };
}
