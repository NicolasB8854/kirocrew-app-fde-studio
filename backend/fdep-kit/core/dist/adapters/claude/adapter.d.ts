/**
 * Claude Code platform adapter.
 *
 * Claude Code uses a single `.claude/CLAUDE.md` file for steering (no multi-file
 * steering support). Auto-inclusion by glob is not natively supported, so the
 * adapter emits a "When working on `<match>`" section heading as a degradation
 * fallback. Slash commands are not supported; command-triggered skills get a
 * natural-language invocation hint instead.
 *
 * Output layout:
 *   .claude/CLAUDE.md              — all steering collapsed into sections
 *   .claude/commands/<programId>-<skillId>.md  — skill files
 *   .claude/specs/<engagementId>/engagement.md
 */
import type { PlatformAdapter } from "../../core/src/renderer/index.js";
export declare const claudeAdapter: PlatformAdapter;
//# sourceMappingURL=adapter.d.ts.map