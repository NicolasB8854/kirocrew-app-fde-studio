/**
 * @fde/core — public library API surface.
 *
 * This module re-exports the loader, planner, renderer, state, and expression
 * subsystems once they land (see tasks 3-13 in the spec). For now it is an
 * intentional stub so the package resolves during scaffolding.
 */
export const FDE_KIT_VERSION = "0.5.0";
// Intention model.
export { isRegulatedIndustry, IntentionValidationError, REGULATED_INDUSTRIES, } from "./intention/types.js";
// AIM bootstrap skill selection.
export { selectAimMode } from "./aim/select.js";
// Renderer types (platform target + adapter contract).
export { PlatformCapability, } from "./renderer/index.js";
//# sourceMappingURL=index.js.map