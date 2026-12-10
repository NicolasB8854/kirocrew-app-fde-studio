/**
 * Cursor platform adapter.
 *
 * Cursor uses `.cursor/rules/<name>.mdc` files with frontmatter directives.
 * Auto-inclusion by glob is supported via a `globs:` frontmatter field.
 * Slash commands are not natively supported. Multi-file steering is supported.
 *
 * Output layout:
 *   .cursor/rules/<programId>-<steeringId>.mdc
 *   .cursor/skills/<programId>-<skillId>.md
 *   .cursor/specs/<engagementId>/engagement.md
 */
import type { PlatformAdapter } from "../../core/src/renderer/index.js";
export declare const cursorAdapter: PlatformAdapter;
//# sourceMappingURL=adapter.d.ts.map