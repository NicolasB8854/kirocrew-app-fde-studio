/**
 * Platform Renderer orchestrator — `renderAll(pipeline, targets, engagementDir)`.
 *
 * Walks every activated program in the pipeline, invokes the appropriate
 * adapter's render methods, and writes files via `writeManaged` so each
 * file carries an FDE_MANAGED header with a content hash.
 *
 * When an adapter emits multiple `WrittenFile` entries that share the same
 * target path (e.g. Claude's `.claude/CLAUDE.md` collecting every steering
 * file into one monolith), the orchestrator concatenates the bodies in a
 * deterministic order (first-emitted-first) and issues a single
 * `writeManaged` call. Without this step the second write would see a
 * mismatched `FDE_MANAGED` hash and the content would be dropped as a
 * false conflict.
 *
 * Requirements: 4.1, 4.2, 4.5, 6.7, 10.3, 11.1
 */
import type { LoadedProgram } from "../loader/index.js";
import type { Pipeline } from "../planner/index.js";
import type { ActiveProgram, LoadedLens } from "../resolver/types.js";
import { type RenderReport } from "./managed.js";
import { type PlatformTarget } from "./index.js";
export interface RenderAllInput {
    pipeline: Pipeline;
    /** Loaded program catalog (needed to resolve steering / skill bodies). */
    programs: LoadedProgram[];
    /** List of platform targets to render. */
    targets: PlatformTarget[];
    /** Root engagement directory; all output is relative to this. */
    engagementDir: string;
    /**
     * Resolver output: active programs with lens-overlay composed
     * effectiveSteering/effectiveSkills. When provided, the renderer
     * materializes lens-contributed files in addition to base program files.
     */
    resolvedActivePrograms?: readonly ActiveProgram[];
    /** Loaded lens catalog (needed to resolve lens overlay file paths). */
    lenses?: readonly LoadedLens[];
}
/**
 * Render the given pipeline into every requested platform target's subtree
 * under `engagementDir`. Returns a consolidated render report.
 */
export declare function renderAll(input: RenderAllInput): Promise<RenderReport>;
//# sourceMappingURL=orchestrator.d.ts.map