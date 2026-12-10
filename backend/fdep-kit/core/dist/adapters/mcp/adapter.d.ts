/**
 * MCP-native adapter.
 *
 * This adapter writes no files. Its purpose is to register a target that
 * the MCP server (see `core/src/mcp/`) satisfies by exposing steering and
 * skill content directly as MCP tools (`fde_get_steering`,
 * `fde_get_skill`). The renderer orchestrator recognizes `style: "mcp"`
 * and skips disk writes for this adapter.
 */
import type { PlatformAdapter } from "../../core/src/renderer/index.js";
export declare const mcpAdapter: PlatformAdapter;
//# sourceMappingURL=adapter.d.ts.map