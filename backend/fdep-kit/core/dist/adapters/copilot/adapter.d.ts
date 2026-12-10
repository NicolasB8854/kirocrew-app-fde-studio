/**
 * GitHub Copilot platform adapter.
 *
 * Copilot uses `.github/instructions/<name>.instructions.md` files with
 * `applyTo:` frontmatter for auto-inclusion by glob. Slash commands are
 * not natively supported; command-triggered skills get a natural-language
 * invocation hint. Multi-file steering is supported (one file per steering).
 *
 * Output layout:
 *   .github/instructions/<programId>-<steeringId>.instructions.md
 *   .github/skills/<programId>-<skillId>.md
 *   .github/specs/<engagementId>/engagement.md
 */
import type { PlatformAdapter } from "../../core/src/renderer/index.js";
export declare const copilotAdapter: PlatformAdapter;
//# sourceMappingURL=adapter.d.ts.map