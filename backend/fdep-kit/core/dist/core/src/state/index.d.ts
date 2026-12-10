/**
 * State Manager — owns reads and writes to engagement state and the
 * append-only state/history.jsonl decision log.
 *
 * Also provides checksum-based integrity verification and a replay-from-
 * history reset path (task 13.3).
 *
 * Requirements: 3.1, 3.2, 3.4, 7.1, 7.2, 7.3, 7.4, 11.6
 */
export type PipelineStage = "intent" | "assess" | "transform" | "ai-native";
export interface Decision {
    ts: string;
    actor: "fde" | "system" | "planner";
    kind: string;
    detail: Record<string, unknown>;
    /**
     * SHA-256 hex digest of the full engagement state AFTER this decision
     * was applied. Optional for backward compatibility with legacy history
     * entries written before task 13.3; required on every newly-written row.
     */
    stateChecksum?: string;
}
export interface EngagementState {
    customer: string;
    intent: string[];
    intake: Record<string, unknown>;
    aimTier?: 1 | 2 | 3 | 4 | 5 | undefined;
    currentStage: PipelineStage;
    decisions: Decision[];
    startedAt: string;
    updatedAt: string;
}
/** Patch shape accepted by `updateState`. */
export type StatePatch = Partial<Omit<EngagementState, "customer" | "startedAt" | "decisions">>;
/**
 * Compute a stable SHA-256 hex digest of the engagement state. The digest
 * is deterministic across Node versions and independent of JavaScript's
 * object-insertion order (keys are sorted recursively before hashing).
 *
 * The `stateChecksum` field on stored decisions is NOT included in the
 * hash input so the digest is an invariant of the state content.
 *
 * @see Requirements 7.3, 11.6
 */
export declare function computeStateChecksum(state: EngagementState): string;
/**
 * Load the current engagement state from `state/current.yaml`.
 */
export declare function loadState(engagementDir: string): EngagementState;
/**
 * Write the full engagement state to `state/current.yaml`.
 * Does NOT touch history.jsonl — use `updateState` for tracked changes.
 */
export declare function writeState(engagementDir: string, state: EngagementState): void;
/**
 * Apply a partial patch to the engagement state, append a decision entry
 * to `state/history.jsonl`, and write the updated `state/current.yaml`.
 *
 * The decision entry:
 * - Records the patch in `detail.patch` so it can be replayed by `resetState`.
 * - Carries a `stateChecksum` computed over the full updated state AFTER
 *   the patch was applied.
 *
 * The log is strictly append-only — existing entries are never deleted,
 * reordered, or rewritten.
 */
export declare function updateState(engagementDir: string, patch: StatePatch, decision: Omit<Decision, "ts" | "stateChecksum">): EngagementState;
/**
 * Read all decision entries from `state/history.jsonl`.
 */
export declare function readHistory(engagementDir: string): Decision[];
/**
 * Initialize a fresh engagement state directory with current.yaml and
 * history.jsonl.
 *
 * The last (most recent) decision in `state.decisions` is stamped with a
 * `stateChecksum` computed over the full initial state so that
 * `verifyStateIntegrity` passes immediately after initialization.
 */
export declare function initState(engagementDir: string, state: EngagementState): void;
export interface IntegrityResult {
    ok: boolean;
    reason?: string;
}
/**
 * Verify that `state/current.yaml` is consistent with the latest entry in
 * `state/history.jsonl` by recomputing its checksum and comparing against
 * the checksum stored on the last history row.
 *
 * Returns `{ok: true}` when:
 * - The computed checksum matches the stored one, OR
 * - The last history row carries no `stateChecksum` (legacy engagements
 *   written before task 13.3 are treated as consistent).
 *
 * Returns `{ok: false, reason}` on missing files, parse errors, or a hash
 * mismatch, with `reason` describing which check failed.
 *
 * @see Requirements 3.4, 7.3, 7.4, 11.6
 */
export declare function verifyStateIntegrity(engagementDir: string): IntegrityResult;
/**
 * Rebuild `state/current.yaml` by replaying every decision in
 * `state/history.jsonl` from the beginning.
 *
 * The first decision must be `kind: "engagement-created"` and its `detail`
 * must carry enough seed information to reconstruct the initial state:
 * `customer`, `intent`, `intake`, `aimTier`, `currentStage`, `startedAt`.
 * Each subsequent decision may carry a `detail.patch` that is applied on
 * top of the running state.
 *
 * @throws Error if the history is empty, malformed, or missing the initial
 *         engagement-created decision's seed fields.
 *
 * @see Requirements 3.4, 7.4, 11.6
 */
export declare function resetState(engagementDir: string): EngagementState;
export { applyStateUpdateAndReplan, type ApplyStateUpdateInput, type ApplyStateUpdateResult, } from "./workflow.js";
//# sourceMappingURL=index.d.ts.map