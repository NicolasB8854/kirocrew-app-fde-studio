/**
 * MCP tool surface declarations.
 *
 * Each entry declares the stable external contract for one tool the FDE
 * MCP server exposes. The actual transport (stdio, streamable HTTP) is
 * handled by `server.ts`; the handlers live in `handlers.ts`. Keeping
 * the declarations separate lets tests drive the handlers directly
 * without booting the SDK.
 *
 * Tool surface (design.md §MCP Tool Surface):
 *   - fde_list_programs
 *   - fde_list_lenses
 *   - fde_load_intention
 *   - fde_resolve
 *   - fde_render
 *   - fde_aim_assess
 *   - fde_get_skill
 *   - fde_get_steering
 *   - fde_patch_intention
 *   - fde_get_engagement_context
 *   - fde_init_workspace
 *   - fde_install_assets
 */
export interface McpToolDeclaration {
    readonly name: string;
    readonly description: string;
    readonly inputSchema: Record<string, unknown>;
}
export declare const MCP_TOOLS: readonly McpToolDeclaration[];
//# sourceMappingURL=tools.d.ts.map