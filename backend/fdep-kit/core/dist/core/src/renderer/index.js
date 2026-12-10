/**
 * Platform Renderer — types and orchestration for per-target rendering
 * via adapters. Enforces render isolation, idempotent writes, and
 * managed-file headers.
 */
/* ------------------------------------------------------------------ */
/*  Capability enum                                                    */
/* ------------------------------------------------------------------ */
export var PlatformCapability;
(function (PlatformCapability) {
    PlatformCapability["AutoSteeringByGlob"] = "AutoSteeringByGlob";
    PlatformCapability["SlashCommands"] = "SlashCommands";
    PlatformCapability["FrontmatterDirectives"] = "FrontmatterDirectives";
    PlatformCapability["MultiFileSteering"] = "MultiFileSteering";
    PlatformCapability["ToolInvocationHooks"] = "ToolInvocationHooks";
})(PlatformCapability || (PlatformCapability = {}));
//# sourceMappingURL=index.js.map