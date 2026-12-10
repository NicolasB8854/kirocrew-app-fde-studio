/**
 * Content-portability linter — rejects programs that hard-code customer
 * names that would break portability of the kit.
 *
 * Covers: Requirement 9.3 (reject any program whose markdown or manifest
 * content contains customer-specific names declared disallowed).
 *
 * Design notes:
 *   - Opt-in: when no `.portability.yaml` exists at `programsRoot`, the
 *     scanner returns an empty findings list (never throws).
 *   - Matches are case-insensitive and anchored on `\b` word boundaries so
 *     `Acmescope` does NOT match a rule `Acme`.
 *   - Only scans `.md`, `.yaml`, and `.yml` files — the content authoring
 *     surface. Source code under a program directory is out of scope.
 */
export interface PortabilityFinding {
    filePath: string;
    line: number;
    /** The disallowed term as it appeared in the file (original case). */
    term: string;
    /** The rule name — i.e. the disallowed term as declared in the YAML. */
    rule: string;
}
/**
 * Load-time diagnostic shape emitted by the lens portability scanner.
 *
 * This is the shape consumed by the lens loader (task 5.2) so that
 * portability violations surface alongside schema and id diagnostics.
 */
export interface PortabilityDiagnostic {
    severity: "error";
    /** File path where the violation was found. */
    path: string;
    /** The disallowed-term rule that matched. */
    pattern: string;
    /** Human-readable diagnostic message. */
    message: string;
}
/**
 * Scan `programsRoot` (or a single program directory) recursively for
 * disallowed customer-specific terms declared in
 * `programsRoot/.portability.yaml` (or an explicit disallow list path).
 *
 * @param programsRoot - Directory to scan. Typically the repo's `programs/`
 *                       directory, but may be any subtree (e.g. one program).
 * @param disallowListPath - Optional explicit path to a disallow-list YAML.
 *                           Defaults to `<programsRoot>/.portability.yaml`.
 * @returns Array of findings. Empty when the disallow list is missing or
 *          empty (the linter is opt-in per-repo).
 *
 * @see Requirement 9.3
 */
export declare function scanForPortabilityViolations(programsRoot: string, disallowListPath?: string): PortabilityFinding[];
/**
 * Scan a lenses root (or a list of individual lens directories) for
 * disallowed customer-specific terms, emitting load-time diagnostics
 * one per violation.
 *
 * The scanner reuses the same disallow-list semantics as programs:
 *   - opt-in per repo via a `.portability.yaml` file
 *   - case-insensitive, word-boundary matching
 *   - scans `.md`, `.yaml`, `.yml` only
 *
 * Disallow-list resolution order:
 *   1. `disallowListPath` when provided
 *   2. `<lensesRoot>/.portability.yaml` when `lensesRoot` is a single directory
 *   3. When `lensesRoot` is an array, the common parent directory's
 *      `.portability.yaml` is probed; missing lists yield an empty
 *      diagnostic array (never throws).
 *
 * @param lensesRoot Either a directory holding many lenses (typically
 *                   `./lenses`) or an explicit list of lens directories.
 * @param disallowListPath Optional explicit path to the disallow-list YAML.
 * @returns One diagnostic per violation; empty when the disallow list is
 *          missing, empty, or no violations are found.
 *
 * @see Requirement 10.1, 10.3, 10.4
 */
export declare function scanLensesForPortability(lensesRoot: string | readonly string[], disallowListPath?: string): PortabilityDiagnostic[];
//# sourceMappingURL=portability.d.ts.map