/**
 * @fde/core — public library API surface.
 *
 * This module re-exports the loader, planner, renderer, state, and expression
 * subsystems once they land (see tasks 3-13 in the spec). For now it is an
 * intentional stub so the package resolves during scaffolding.
 */
export declare const FDE_KIT_VERSION = "0.5.0";
export { isRegulatedIndustry, IntentionValidationError, REGULATED_INDUSTRIES, } from "./intention/types.js";
export type { AimScores, AimTier, CloudPosture, Goal, PlatformTargetId, Industry, Intention, IntentionDiagnostic, ProductionInventory, TeamShape, } from "./intention/types.js";
export { selectAimMode } from "./aim/select.js";
export type { AimAssessmentResult, AimMode, AimPreferences, EvidenceRef, } from "./aim/types.js";
export { PlatformCapability, } from "./renderer/index.js";
export type { AdapterStyle, EngagementSpec, PlatformAdapter, PlatformTarget, RenderContext, Skill as RendererSkill, SteeringFile, WrittenFile, } from "./renderer/index.js";
//# sourceMappingURL=index.d.ts.map