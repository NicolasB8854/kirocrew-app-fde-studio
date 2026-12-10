/**
 * Cline / Roo Code platform adapter.
 *
 * Cline consumes rules from `.clinerules/` at the workspace root. Each
 * file is rendered as plain markdown; auto-steering by glob is expressed
 * via a "When working on <glob>" heading so the content is still
 * discoverable without native glob support.
 *
 * Output layout:
 *   .clinerules/<programId>-<steeringId>.md
 *   .clinerules/skills/<programId>-<skillId>.md
 *   .clinerules/engagement.md
 */
import type { PlatformAdapter } from "../../core/src/renderer/index.js";
export declare const clineAdapter: PlatformAdapter;
//# sourceMappingURL=adapter.d.ts.map