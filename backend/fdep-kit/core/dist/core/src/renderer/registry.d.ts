/**
 * Adapter registry — maps platform target ids to adapter implementations.
 *
 * The registry is bootstrapped from the declarative `adapters/manifest.json`
 * rather than by hard-coding the adapter list here. The manifest is the
 * source of truth for:
 *   - the set of registered `PlatformTarget` ids (all 14),
 *   - each adapter's `style` (`"file"` vs `"mcp"`),
 *   - each file-style adapter's `targetDir` (e.g. `.kiro/`, `.github/`),
 *   - the module specifier where each adapter's implementation lives.
 *
 * Because ESM requires module specifiers to be statically analyzable, the
 * actual `import` statements for each adapter are still emitted at the top
 * of this file. The manifest's `module` field is validated at load time
 * against the static import table so the two stay in lock-step.
 *
 * 14 targets:
 *   - File-based: kiro, claude, copilot, codex, cursor, cline, continue,
 *     aider, windsurf, zed, chatgpt-custom-gpt, gemini-code-assist
 *   - MCP-native (no file output): mcp
 */
import type { PlatformAdapter, PlatformTarget } from "./index.js";
/** Return the adapter for `target`, or throw with the list of valid targets. */
export declare function getAdapter(target: string): PlatformAdapter;
/** List all registered platform target ids. */
export declare function listAdapters(): PlatformTarget[];
//# sourceMappingURL=registry.d.ts.map