/**
 * Shared helpers used by multiple platform adapters to keep their bodies
 * compact and consistent.
 */
import { PlatformCapability, type Skill, type SteeringFile, type WrittenFile } from "../../core/src/renderer/index.js";
/**
 * Build a typed `ReadonlySet<PlatformCapability>` from a capability map that
 * uses the enum member names as keys. Keeps adapter bodies DRY while
 * satisfying the `PlatformAdapter.capabilities` contract.
 */
export declare function capabilitySet(flags: Partial<Record<keyof typeof PlatformCapability, boolean>>): ReadonlySet<PlatformCapability>;
/** Emit a steering file as frontmatter + body at the given relative path. */
export declare function renderSteeringMarkdown(steering: SteeringFile, path: string): WrittenFile;
/**
 * Emit a steering file with a "## When working on <glob>" heading prefix
 * for targets that do not support auto-steering by glob natively. The
 * heading is purely informational so the content is still discoverable.
 */
export declare function renderSteeringWithGlobHeading(steering: SteeringFile, path: string): WrittenFile;
/** Emit a skill as frontmatter + body at the given relative path. */
export declare function renderSkillMarkdown(skill: Skill, path: string): WrittenFile;
//# sourceMappingURL=helpers.d.ts.map