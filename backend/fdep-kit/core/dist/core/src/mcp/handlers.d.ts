/**
 * MCP tool handlers — pure business logic behind the MCP server.
 *
 * Each handler is a plain async function so tests can drive it directly
 * without booting the SDK transport. All handlers share a single
 * `HandlerContext` carrying the workspace root, the loaded catalog, and
 * the session-scoped map of loaded intentions. The context is built once
 * by `server.ts` at startup and passed to each handler.
 *
 * Intentions are identified by an ephemeral `intentionId` string (UUID
 * v4 via `node:crypto.randomUUID()`). The server holds them in-memory
 * for the lifetime of the session — no persistence, no disk writes.
 */
import { type LoadedProgram } from "../loader/index.js";
import { type IntentionPatch } from "../intention/patch.js";
import type { LoadedLens, ResolvedGraph } from "../resolver/types.js";
import type { Intention } from "../intention/types.js";
import type { PlatformTarget } from "../renderer/index.js";
import type { AimAssessmentResult, AimMode } from "../aim/types.js";
/**
 * Shared per-session context threaded through every handler.
 */
export interface HandlerContext {
    /** Absolute path to the fde-kit workspace root. */
    readonly workspaceRoot: string;
    /** Loaded program catalog. */
    readonly programs: readonly LoadedProgram[];
    /** Loaded lens catalog. */
    readonly lenses: readonly LoadedLens[];
    /** Session-scoped intention handles. */
    readonly intentions: Map<string, Intention>;
    /** Engagement folder per intentionId, learned from render or context resume. */
    readonly engagementDirs: Map<string, string>;
    /** Patches applied before the engagement folder was known; recorded on render. */
    readonly pendingPatches: Map<string, IntentionPatchRecord[]>;
}
/** What gets recorded in history for one `fde_patch_intention` call. */
export interface IntentionPatchRecord {
    ts: string;
    fields: string[];
    mode: "merge" | "replace";
    reason?: string;
}
/**
 * Build a handler context from a workspace root by loading programs and
 * lenses from disk. Used by `server.ts` and by tests.
 */
export declare function buildHandlerContext(workspaceRoot: string): HandlerContext;
export declare function handleListPrograms(ctx: HandlerContext): Promise<{
    programs: {
        id: string;
        name: string;
        version: string;
        tags: string[];
    }[];
}>;
export declare function handleListLenses(ctx: HandlerContext): Promise<{
    lenses: {
        id: string;
        industry: string;
        tags: readonly string[];
    }[];
}>;
export declare function handleLoadIntention(ctx: HandlerContext, input: unknown): Promise<{
    intentionId: string;
    diagnostics: [];
}>;
export declare function handleResolve(ctx: HandlerContext, input: {
    intentionId: string;
}): Promise<ResolvedGraph>;
export interface RenderInput {
    intentionId: string;
    engagementDir: string;
    targets: PlatformTarget[];
}
export declare function handleRender(ctx: HandlerContext, input: RenderInput): Promise<{
    report: import("../renderer/managed.js").RenderReport;
    graph: ResolvedGraph;
}>;
export interface PatchIntentionInput {
    intentionId: string;
    patch: IntentionPatch;
    mode?: "merge" | "replace";
    /** Why the intention changed; recorded in state/history.jsonl. */
    reason?: string;
    /** Engagement folder to record into; defaults to the one this session rendered or resumed. */
    engagementDir?: string;
}
export declare function handlePatchIntention(ctx: HandlerContext, input: PatchIntentionInput): Promise<{
    intention: Intention;
    recordedIn: string | null;
}>;
export declare function handleGetSkill(ctx: HandlerContext, input: {
    skillId: string;
    file?: string;
}): Promise<{
    file: string;
    programId: string;
    content: string;
    skill?: never;
    lensId?: never;
} | {
    skill: import("../loader/index.js").LoadedSkill;
    file?: never;
    programId?: never;
    content?: never;
    lensId?: never;
} | {
    file: string;
    lensId: string;
    content: string;
    programId?: never;
    skill?: never;
}>;
export declare function handleGetSteering(ctx: HandlerContext, input: {
    steeringId: string;
}): Promise<{
    steering: import("../loader/index.js").LoadedSteering;
}>;
export interface AimAssessInput {
    intentionId: string;
    mode?: AimMode;
    responses?: Record<string, Record<string, unknown>>;
    forceMode?: AimMode;
}
export declare function handleAimAssess(ctx: HandlerContext, input: AimAssessInput): Promise<{
    mode: AimMode;
    assessment: AimAssessmentResult;
    intention: Intention;
    graph: ResolvedGraph;
}>;
export interface GetEngagementContextInput {
    engagementDir: string;
}
export declare function handleGetEngagementContext(ctx: HandlerContext, input: GetEngagementContextInput): Promise<{
    intentionId: string | null;
    intention: Intention | null;
    resolution: ResolvedGraph | null;
    aidlcState: Record<string, unknown> | null;
    currentStage: string | null;
    activePrograms: string[];
    engagementDir: string;
}>;
export interface InitWorkspaceInput {
    workspaceDir: string;
}
export declare function handleInitWorkspace(ctx: HandlerContext, input: InitWorkspaceInput): Promise<{
    installed: string[];
    workspaceDir: string;
}>;
export interface InstallAssetsInput {
    programId: string;
    engagementDir: string;
    target: string;
}
export declare function handleInstallAssets(ctx: HandlerContext, input: InstallAssetsInput): Promise<{
    installed: string[];
    programId: string;
    target: string;
    count: number;
}>;
export declare function intentionFingerprint(intention: Intention): string;
//# sourceMappingURL=handlers.d.ts.map