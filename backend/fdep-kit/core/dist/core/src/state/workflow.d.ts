/**
 * State workflow — wires `updateState` together with the planner and
 * renderer so that every state change triggers a replan and re-render
 * across the platform targets previously rendered for the engagement.
 *
 * Requirements: 3.5
 */
import { type Pipeline } from "../planner/index.js";
import type { PlatformTarget } from "../renderer/index.js";
import type { RenderReport } from "../renderer/managed.js";
import { type Decision, type EngagementState, type StatePatch } from "./index.js";
export interface ApplyStateUpdateInput {
    /** Absolute path to the engagement directory. */
    engagementDir: string;
    /** Path to the fde-kit root (source of programs, pipelines, schemas). */
    kitRoot: string;
    /** Field patch to merge into the engagement state. */
    patch: StatePatch;
    /** Decision record describing why the patch was applied. */
    decision: Omit<Decision, "ts" | "stateChecksum">;
    /** Pipeline name (defaults to "default"). */
    pipelineName?: string;
    /**
     * Optional override for the platform targets to re-render. Defaults to the
     * `targets` listed in the engagement's `render-manifest.json`, or to
     * `["kiro", "claude"]` if the manifest is missing.
     */
    targets?: PlatformTarget[];
}
export interface ApplyStateUpdateResult {
    state: EngagementState;
    pipeline: Pipeline;
    report: RenderReport;
    targets: PlatformTarget[];
}
/**
 * Apply a state update, re-plan the pipeline preserving completed stages,
 * and re-render every platform target previously rendered for this
 * engagement.
 *
 * The flow is:
 * 1. `updateState(engagementDir, patch, decision)` — writes the updated
 *    state and appends a decision row (with checksum) to history.jsonl.
 * 2. Detect previously rendered targets via `render-manifest.json`,
 *    falling back to `["kiro", "claude"]` if the manifest is absent.
 * 3. Load the program catalog and pipeline definition from `kitRoot`.
 * 4. Reconstruct the prior `Pipeline` from `pipeline.json`; if absent,
 *    start from a fresh plan so `replan` still has something to preserve.
 * 5. Call `replan(previous, newState, programs, pipelineDef)` to produce
 *    a refreshed pipeline that keeps completed stages byte-for-byte.
 * 6. Call `renderAll` against the resolved targets.
 * 7. Persist the refreshed `pipeline.json` and an updated
 *    `render-manifest.json`.
 *
 * @see Requirement 3.5
 */
export declare function applyStateUpdateAndReplan(input: ApplyStateUpdateInput): Promise<ApplyStateUpdateResult>;
//# sourceMappingURL=workflow.d.ts.map