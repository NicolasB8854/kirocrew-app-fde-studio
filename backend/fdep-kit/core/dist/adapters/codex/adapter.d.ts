/**
 * Codex platform adapter.
 *
 * Codex uses a single `.codex/AGENTS.md` file (no multi-file steering).
 * Auto-inclusion by glob is not supported; the adapter emits a
 * "When working on `<match>`" section heading as a degradation fallback.
 * Slash commands are not supported; command-triggered skills get a
 * natural-language invocation hint.
 *
 * Output layout:
 *   .codex/AGENTS.md                          — all steering collapsed into sections
 *   .codex/skills/<programId>-<skillId>.md    — skill files
 *   .codex/specs/<engagementId>/engagement.md
 */
import type { PlatformAdapter } from "../../core/src/renderer/index.js";
export declare const codexAdapter: PlatformAdapter;
//# sourceMappingURL=adapter.d.ts.map