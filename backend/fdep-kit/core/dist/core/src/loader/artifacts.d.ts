/**
 * Helpers to load steering and skill artifact files (markdown + frontmatter)
 * from disk after program manifests have been validated.
 */
import type { LoadedSteering, LoadedSkill } from "./index.js";
/** Load a steering file from disk. Throws on missing required fields. */
export declare function loadSteeringFile(filePath: string): LoadedSteering;
/** Load a skill file from disk. Throws on missing required fields. */
export declare function loadSkillFile(filePath: string): LoadedSkill;
//# sourceMappingURL=artifacts.d.ts.map