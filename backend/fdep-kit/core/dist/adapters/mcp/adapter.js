/**
 * MCP-native adapter.
 *
 * This adapter writes no files. Its purpose is to register a target that
 * the MCP server (see `core/src/mcp/`) satisfies by exposing steering and
 * skill content directly as MCP tools (`fde_get_steering`,
 * `fde_get_skill`). The renderer orchestrator recognizes `style: "mcp"`
 * and skips disk writes for this adapter.
 */
import { capabilitySet } from "../_shared/helpers.js";
const CAPABILITIES = {
    AutoSteeringByGlob: false,
    SlashCommands: false,
    FrontmatterDirectives: false,
    MultiFileSteering: true,
    ToolInvocationHooks: true,
};
export const mcpAdapter = {
    id: "mcp",
    style: "mcp",
    capabilities: capabilitySet({
        AutoSteeringByGlob: false,
        SlashCommands: false,
        FrontmatterDirectives: false,
        MultiFileSteering: true,
        ToolInvocationHooks: true,
    }),
    renderSteering(_steering, _ctx) {
        return [];
    },
    renderSkill(_skill, _ctx) {
        return [];
    },
    renderSpec(_spec, _ctx) {
        return [];
    },
    supports(capability) {
        return CAPABILITIES[capability] === true;
    },
};
//# sourceMappingURL=adapter.js.map