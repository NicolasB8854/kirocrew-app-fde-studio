/**
 * Pipeline Planner — deterministic, pure function over
 * (programs, state, pipelineDef) that produces a Pipeline instance.
 *
 * The planner evaluates each program's applicability rules against the
 * current engagement state, scores and ranks candidates per stage,
 * enforces dependency constraints, and returns a fully resolved Pipeline.
 */
import type { LoadedProgram } from "../loader/index.js";
export type PipelineStage = "intent" | "assess" | "transform" | "ai-native";
export interface PipelineDef {
    stages: PipelineStage[];
    entry: Record<string, string>;
}
export interface PlanInput {
    programs: LoadedProgram[];
    state: PlanState;
    pipelineDef: PipelineDef;
}
export interface PlanState {
    customer: string;
    intent: string[];
    aimTier?: number | undefined;
    intake: Record<string, unknown>;
    currentStage: PipelineStage;
}
export interface ActivatedProgram {
    programId: string;
    reason: string;
    score: number;
}
export interface ExitCriterion {
    id: string;
    description: string;
    check: string;
    target?: string | undefined;
}
export interface PipelineStageInstance {
    stage: PipelineStage;
    activatedPrograms: ActivatedProgram[];
    status: "pending" | "active" | "done" | "skipped";
    entryCondition: string;
    exitCriteria: ExitCriterion[];
    expectedArtifacts: string[];
}
export interface Pipeline {
    engagementId: string;
    stages: PipelineStageInstance[];
    createdAt: string;
    version: string;
}
/**
 * Produce a Pipeline instance from a program catalog, engagement state,
 * and pipeline definition.
 *
 * This function is **pure and deterministic**: given the same inputs
 * (regardless of program catalog ordering), it produces the same Pipeline.
 *
 * Determinism is achieved by:
 * 1. Sorting candidates by score descending, then by programId ascending
 *    (stable tiebreaker) before emitting activatedPrograms.
 * 2. Using no randomness or external state.
 */
export declare function plan(input: PlanInput): Pipeline;
/**
 * Re-plan the pipeline under an updated engagement state while preserving
 * the historical record of already-completed stages.
 *
 * Behavior:
 * 1. Produces a fresh pipeline via `plan({ programs, state: newState, pipelineDef })`.
 * 2. For every stage in the newly-planned pipeline, if the corresponding
 *    stage in `currentPipeline` (matched by `stage` key) has `status === "done"`,
 *    the preserved stage from `currentPipeline` replaces the freshly-planned one
 *    byte-for-byte (deep-cloned so callers can't mutate history).
 * 3. Pending, active, and skipped stages are taken from the fresh plan so that
 *    state-driven changes to applicability/dependencies take effect.
 * 4. `engagementId` and `version` come from the fresh plan; `createdAt` is a
 *    fresh ISO timestamp (matching `plan()`'s contract).
 *
 * Pure and deterministic modulo `createdAt`: given identical inputs, the
 * returned pipeline's `stages`, `engagementId`, and `version` are identical.
 *
 * Defensive note: if `currentPipeline` and the fresh plan disagree on the set
 * of stages (shouldn't happen with a stable `pipelineDef`), only stages whose
 * `stage` key exists in both are preserved when done; otherwise the fresh
 * plan's stage is used.
 *
 * @see Requirement 3.5
 */
export declare function replan(currentPipeline: Pipeline, newState: PlanState, programs: LoadedProgram[], pipelineDef: PipelineDef): Pipeline;
//# sourceMappingURL=index.d.ts.map