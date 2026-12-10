/**
 * Program Loader — parses and validates program.yaml manifests, skill and
 * steering files, and enforces cross-file reference integrity.
 *
 * Diagnostics are collected and returned (or thrown) so callers get
 * actionable error messages with file paths, field names, and cycle details.
 */
export interface Diagnostic {
    severity: "error" | "warning";
    message: string;
    file?: string;
    field?: string;
    line?: number;
    column?: number;
}
export interface LoadedProgram {
    id: string;
    name: string;
    version: string;
    summary: string;
    owner: string;
    stages: string[];
    applicability: Array<{
        when: string;
        weight: number;
    }>;
    skills: string[];
    steering: string[];
    templates: string[];
    playbooks: string[];
    references: string[];
    exitCriteria: Array<{
        id: string;
        description: string;
        check: string;
        target?: string;
    }>;
    dependsOn?: string[];
    tags?: string[];
    /** Absolute path to the program directory on disk. */
    _dir: string;
    /** Absolute path to the program.yaml file. */
    _manifestPath: string;
}
export interface LoadedSteering {
    id: string;
    description?: string | undefined;
    inclusion: "always" | "auto" | "manual";
    match?: string | undefined;
    priority: number;
    body: string;
}
export interface LoadedSkill {
    id: string;
    name: string;
    description: string;
    trigger: {
        kind: string;
        phrase?: string | undefined;
        on?: string | undefined;
    };
    body: string;
    inputs?: Array<{
        name: string;
        type: string;
        required: boolean;
        prompt?: string | undefined;
    }> | undefined;
    outputs?: Array<{
        name: string;
        path: string;
        kind: string;
    }> | undefined;
    steeringRefs?: string[] | undefined;
}
export declare class LoadError extends Error {
    readonly diagnostics: Diagnostic[];
    constructor(message: string, diagnostics: Diagnostic[]);
}
export interface LoadResult {
    programs: LoadedProgram[];
    diagnostics: Diagnostic[];
}
/**
 * Options influencing the loader's cross-file checks. All default to `true`
 * so existing callers see no behavior change.
 */
export interface LoadOptions {
    /**
     * When `true` (default), after successful program loading the portability
     * linter is invoked over each root that carries a `.portability.yaml` file.
     * When the file is missing, no scan runs and no diagnostics are emitted —
     * the linter is opt-in per-repo.
     *
     * @see Requirement 9.3
     */
    checkPortability?: boolean;
}
/** Reset cached validators (useful in tests). */
export declare function resetValidators(): void;
/**
 * Load all programs from the given root directory.
 *
 * @param root - Path to the directory containing program subdirectories
 *               (e.g. `./programs`).
 * @param schemasDir - Path to the directory containing JSON Schema files.
 * @param options - Optional cross-file check toggles (see {@link LoadOptions}).
 * @returns LoadResult with programs and diagnostics.
 * @throws LoadError if any fatal diagnostics are found.
 */
export declare function loadAll(root: string, schemasDir: string, options?: LoadOptions): LoadResult;
/**
 * Load all programs from `root` plus any additional directories listed in the
 * `FDE_PROGRAMS_PATH` environment variable.
 *
 * `FDE_PROGRAMS_PATH` is split on the OS path separator (`path.delimiter`).
 * Empty entries are ignored. When the variable is unset or empty, behavior is
 * identical to {@link loadAll}. The primary `root` is always included.
 *
 * Program `id` uniqueness is enforced across the merged set; duplicates
 * across directories produce the same diagnostic format as intra-root
 * duplicates (listing every offending manifest path).
 *
 * @param root - Primary path to the directory containing program subdirectories.
 * @param schemasDir - Path to the directory containing JSON Schema files.
 * @param env - Environment record (defaults to `process.env`); used to read
 *              `FDE_PROGRAMS_PATH`.
 * @returns LoadResult with the merged programs and diagnostics.
 * @throws LoadError if any fatal diagnostics are found.
 *
 * @see Requirement 5.8
 */
export declare function loadAllWithEnv(root: string, schemasDir: string, env?: NodeJS.ProcessEnv, options?: LoadOptions): LoadResult;
/**
 * Emit a canonical YAML representation of a manifest/skill/steering value.
 * Key ordering is stable and normalized.
 */
export declare function printYaml(value: Record<string, unknown>): string;
/**
 * Parse a YAML string into a plain object.
 */
export declare function parseManifestYaml(raw: string): Record<string, unknown>;
//# sourceMappingURL=index.d.ts.map