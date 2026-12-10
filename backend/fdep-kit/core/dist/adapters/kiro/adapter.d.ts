/**
 * Kiro platform adapter.
 *
 * Kiro supports frontmatter directives, auto-steering by glob, slash commands,
 * and multi-file steering natively. This adapter preserves the portable FDE
 * artifact format with minimal transformation.
 *
 * Output layout:
 *   .kiro/steering/<programId>-<steeringId>.md
 *   .kiro/skills/<programId>-<skillId>/SKILL.md
 *   .kiro/skills/<programId>-<skillId>/references/<filename>
 *   .kiro/specs/<engagementId>/
 */
import type { PlatformAdapter } from "../../core/src/renderer/index.js";
export declare const kiroAdapter: PlatformAdapter;
//# sourceMappingURL=adapter.d.ts.map