/**
 * MCP server entry point — wires tool declarations to handlers and
 * exposes an `ace mcp serve` runtime.
 *
 * Uses the low-level Server class from @modelcontextprotocol/sdk with
 * raw JSON Schema tool definitions. The McpServer high-level API requires
 * Zod schemas which would add a dependency; the low-level Server class
 * is stable and fully supported.
 *
 * The server itself is a thin facade: programs and lenses are loaded
 * from the workspace on startup, and every tool call resolves to the
 * same pure-function code path used by the CLI. That sameness is what
 * gives property P8 (MCP-vs-clone equivalence) its guarantee.
 *
 * Strict mode: when `--strict` is set and the git working tree has
 * uncommitted changes to files that could alter resolution (programs,
 * lenses, schemas), the server logs a warning and refuses to serve.
 */
import { type HandlerContext } from "./handlers.js";
export interface StartMcpServerOptions {
    readonly workspaceRoot: string;
    readonly strict?: boolean;
}
/**
 * Start the MCP server over stdio. Returns after the initialization
 * handshake; the caller owns the process lifecycle.
 */
export declare function startMcpServer(opts: StartMcpServerOptions): Promise<void>;
/**
 * Dispatch a single tool call against the handler context. Exported for
 * direct use in tests (task 10.5 — MCP handler tests).
 */
export declare function dispatchTool(ctx: HandlerContext, name: string, args: Record<string, unknown>): Promise<unknown>;
//# sourceMappingURL=server.d.ts.map