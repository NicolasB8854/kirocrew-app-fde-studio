/**
 * Thin, deterministic bridge to the vendored FDE Delivery Kit.
 *
 * The kit's MCP handlers are plain async functions over a HandlerContext that
 * holds the loaded program and lens catalog. We build one context per backend
 * process and call the handlers directly, so the dashboard gets exactly the
 * same resolution and render the kit's MCP server would produce for an agent.
 *
 * Intention handles are session state inside the context. Every operation here
 * loads its own intention and drops the handle afterwards, so nothing leaks
 * between requests and the backend stays effectively stateless.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const KIT_ROOT = join(HERE, "..", "fdep-kit");

/** Render targets the kit supports. Studio offers the ones Kiro Crew users need. */
export const RENDER_TARGETS = Object.freeze(["kiro", "claude", "codex", "cursor", "copilot"]);

/** Goal identifiers accepted by the kit's intention schema (schemas/intention.schema.json). */
export const GOALS = Object.freeze([
  "build",
  "aidlc",
  "responsible-ai",
  "ai-operations",
  "prototyping",
  "resilience",
  "gen-ai-rollout",
  "other",
]);

/** Industries accepted by the kit's intention schema. */
export const INDUSTRIES = Object.freeze([
  "financial-services",
  "healthcare",
  "life-sciences",
  "entertainment",
  "public-sector",
  "retail",
  "manufacturing",
  "other",
]);

let handlersPromise = null;
let ctx = null;

async function handlers() {
  if (!handlersPromise) {
    const url = pathToFileURL(join(KIT_ROOT, "core", "dist", "core", "src", "mcp", "handlers.js")).href;
    handlersPromise = import(url);
  }
  return handlersPromise;
}

async function context() {
  const h = await handlers();
  if (!ctx) ctx = h.buildHandlerContext(KIT_ROOT);
  return { h, ctx };
}

/** Metadata about the vendored kit (version, upstream commit). */
export function kitInfo() {
  const vendoredPath = join(KIT_ROOT, "VENDORED.json");
  const pkgPath = join(KIT_ROOT, "package.json");
  const vendored = existsSync(vendoredPath) ? JSON.parse(readFileSync(vendoredPath, "utf-8")) : {};
  const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, "utf-8")) : {};
  return {
    version: vendored.version ?? pkg.version ?? "unknown",
    commit: vendored.commit ?? null,
    upstream: vendored.upstream ?? "https://github.com/aws-samples/sample-fdep-mcp-server",
  };
}

/**
 * The full catalog for the dashboard: programs with their activation rules,
 * lenses with the industry that triggers them, and the schema enums the
 * intention form offers.
 */
export async function catalog() {
  const { ctx } = await context();
  return {
    kit: kitInfo(),
    goals: GOALS,
    industries: INDUSTRIES,
    targets: RENDER_TARGETS,
    programs: ctx.programs.map((p) => ({
      id: p.id,
      name: p.name,
      version: p.version,
      summary: p.summary ?? "",
      tags: p.tags ?? [],
      applicability: (p.applicability ?? []).map((r) => ({ when: r.when, weight: r.weight })),
    })),
    lenses: ctx.lenses.map((l) => ({
      id: l.id,
      industry: l.industry,
      tags: l.tags ?? [],
      overlays: (l.overlays ?? []).map((o) => o.targetProgram),
    })),
  };
}

/**
 * Normalise a user-supplied intention into the kit's schema shape.
 * Only known fields are carried over; validation itself is the kit's job.
 */
export function normaliseIntention(input) {
  const src = input && typeof input === "object" ? input : {};
  const out = {
    schemaVersion: "1",
    customer: String(src.customer ?? "").trim(),
    goals: Array.isArray(src.goals) ? [...new Set(src.goals.map(String))] : [],
    updatedAt: new Date().toISOString(),
  };
  if (src.industry) out.industry = String(src.industry);
  if (typeof src.regulated === "boolean") out.regulated = src.regulated;
  if (typeof src.notes === "string" && src.notes.trim()) out.notes = src.notes.trim();
  const tier = Number(src.aimTier);
  if (Number.isInteger(tier) && tier >= 1 && tier <= 5) {
    out.aim = { business: tier, governance: tier, security: tier, overall: tier };
  } else if (src.aim && typeof src.aim === "object") {
    out.aim = src.aim;
  }
  for (const key of ["cloud", "team", "production", "workload"]) {
    if (src[key] && typeof src[key] === "object") out[key] = src[key];
  }
  return out;
}

async function withIntention(intention, fn) {
  const { h, ctx } = await context();
  const { intentionId } = await h.handleLoadIntention(ctx, structuredClone(intention));
  try {
    return await fn(h, ctx, intentionId);
  } finally {
    ctx.intentions.delete(intentionId);
    ctx.engagementDirs?.delete?.(intentionId);
    ctx.pendingPatches?.delete?.(intentionId);
  }
}

/** Which catalog programs did NOT activate, with the rules they offered. */
function inactivePrograms(ctx, graph) {
  const active = new Set(graph.activePrograms.map((p) => p.id));
  return ctx.programs
    .filter((p) => !active.has(p.id))
    .map((p) => ({
      id: p.id,
      name: p.name,
      rules: (p.applicability ?? []).map((r) => ({ when: r.when, weight: r.weight, matched: false })),
    }));
}

function summariseGraph(ctx, graph) {
  const names = new Map(ctx.programs.map((p) => [p.id, p.name]));
  return {
    checksum: graph.intentionChecksum,
    active: graph.activePrograms.map((p) => ({
      id: p.id,
      name: names.get(p.id) ?? p.id,
      score: p.score,
      trace: p.trace ?? [],
      skills: p.effectiveSkills?.length ?? 0,
      steering: p.effectiveSteering?.length ?? 0,
      exitCriteria: p.effectiveExitCriteria ?? [],
      overlayedBy: p.overlayedBy ?? [],
    })),
    inactive: inactivePrograms(ctx, graph),
    lenses: (graph.activeLenses ?? []).map((l) => (typeof l === "string" ? { id: l } : l)),
    diagnostics: graph.diagnostics ?? [],
  };
}

/** Validate and resolve an intention without writing anything to disk. */
export async function preview(rawIntention) {
  const intention = normaliseIntention(rawIntention);
  return withIntention(intention, async (h, ctx, id) => {
    const graph = await h.handleResolve(ctx, { intentionId: id });
    return { intention, resolution: summariseGraph(ctx, graph) };
  });
}

/** Name Studio gives the kit's engagement README when the project already has one. */
export const FDE_README = "FDE-README.md";

/** True when a README is one the kit itself generated for an engagement. */
export function isKitReadme(text) {
  return typeof text === "string" && text.includes("## Active Programs") && text.includes("fde_get_engagement_context");
}

/**
 * The kit's render writes README.md unconditionally. In an existing project
 * that would replace the project's own README, so Studio keeps the project's
 * file and moves the kit's version to FDE-README.md instead.
 */
function protectReadme(dir) {
  const readme = join(dir, "README.md");
  const before = existsSync(readme) ? readFileSync(readme) : null;
  return () => {
    if (before === null || isKitReadme(before.toString("utf-8"))) return { readme: "README.md", preserved: false };
    const after = existsSync(readme) ? readFileSync(readme) : null;
    if (after !== null && !after.equals(before)) writeFileSync(join(dir, FDE_README), after);
    writeFileSync(readme, before);
    return { readme: FDE_README, preserved: true };
  };
}

/**
 * Initialise the orchestration layer in `dir`, then render the engagement for
 * the given targets. This is the same sequence as the workshop
 * (fde_init_workspace -> fde_load_intention -> fde_resolve -> fde_render).
 */
export async function render(dir, rawIntention, targets = ["kiro"]) {
  const chosen = targets.filter((t) => RENDER_TARGETS.includes(t));
  if (chosen.length === 0) throw new Error("Pick at least one render target");
  const intention = normaliseIntention(rawIntention);
  const { h, ctx } = await context();
  const restoreReadme = protectReadme(dir);
  const init = await h.handleInitWorkspace(ctx, { workspaceDir: dir });
  return withIntention(intention, async (h2, ctx2, id) => {
    let rendered;
    let graph;
    let readme;
    try {
      graph = await h2.handleResolve(ctx2, { intentionId: id });
      rendered = await h2.handleRender(ctx2, { intentionId: id, engagementDir: dir, targets: chosen });
    } finally {
      readme = restoreReadme();
    }
    const report = rendered?.report ?? rendered ?? {};
    return {
      intention,
      resolution: summariseGraph(ctx2, graph),
      init: { written: Array.isArray(init?.written) ? init.written.length : undefined },
      readme,
      report: {
        written: Array.isArray(report.written) ? report.written.length : Number(report.written ?? 0),
        conflicts: Array.isArray(report.conflicts) ? report.conflicts : [],
      },
    };
  });
}

/** Re-render an existing engagement from its persisted state/intention.json. */
export async function rerender(dir, targets = ["kiro"]) {
  const statePath = join(dir, "state", "intention.json");
  if (!existsSync(statePath)) throw new Error("No state/intention.json in this folder");
  const stored = JSON.parse(readFileSync(statePath, "utf-8"));
  const intention = stored.intention ?? stored;
  return render(dir, { ...intention, aimTier: undefined }, targets);
}
