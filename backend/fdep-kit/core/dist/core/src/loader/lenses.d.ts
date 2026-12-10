/**
 * Lens loader — parses and validates `lens.yaml` manifests, enforces id
 * uniqueness and cross-reference integrity, and pre-validates every
 * activation expression via the restricted DSL parser.
 *
 * The loader returns a `LoadedLens[]` compatible with the resolver's
 * `ResolveInput.lenses` shape. Diagnostic handling mirrors the program
 * loader: fatal errors throw `LoadError`; warnings are collected in the
 * result.
 */
import { type Diagnostic, type LoadedProgram } from "./index.js";
import type { LoadedLens } from "../resolver/types.js";
/** Reset the cached validator (test hook). */
export declare function resetLensValidator(): void;
export interface LoadLensesResult {
    readonly lenses: LoadedLens[];
    readonly diagnostics: Diagnostic[];
}
/**
 * Load every lens from a root directory of the shape:
 *
 *   lenses/
 *     financial-services-lens/
 *       lens.yaml
 *       steering/ (referenced files)
 *       skills/ (referenced files)
 *
 * @param root - Root directory containing lens subdirectories.
 * @param schemasDir - Directory containing lens.schema.json.
 * @param programs - The already-loaded program catalog (used to validate
 *                   that every overlay `targetProgram` references a known
 *                   program id).
 * @returns LoadLensesResult with lenses and diagnostics.
 * @throws LoadError when any error-level diagnostic is present.
 */
export declare function loadLenses(root: string, schemasDir: string, programs: readonly LoadedProgram[]): LoadLensesResult;
//# sourceMappingURL=lenses.d.ts.map