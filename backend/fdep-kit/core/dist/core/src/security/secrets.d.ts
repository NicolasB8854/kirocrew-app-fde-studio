/**
 * Secrets scanner — gitleaks-style regex scanner used by `npm run scan:secrets`
 * and the CI workflow to reject commits containing credentials.
 *
 * Covers: Requirement 9.2 (secrets scanner reports file path and match type).
 *
 * Design notes:
 *   - Pure, synchronous, zero dependencies (just node:fs + node:path).
 *   - Walks any number of file or directory paths.
 *   - For every text file, scans line-by-line against the RULES table below.
 *   - Common binary extensions and noise directories are skipped by default.
 *   - Callers may pass an `opts.ignore` predicate for test-time customization.
 */
export interface SecretFinding {
    /** Absolute or caller-relative path to the file containing the match. */
    filePath: string;
    /** 1-indexed line number. */
    line: number;
    /** Name of the rule that matched (from {@link RULES}). */
    rule: string;
    /** Truncated snippet of the matching line (≤ 120 chars). */
    snippet: string;
}
export interface ScanOptions {
    /**
     * Optional predicate called with every absolute path (file or directory)
     * before it is inspected. Returning `true` skips the path entirely.
     * Intended for test-time isolation.
     */
    ignore?: (path: string) => boolean;
}
/**
 * Scan the given file and directory paths for secrets. Directories are
 * recursed into. Results are returned in discovery order (stable per input).
 *
 * @param paths - Files or directories to scan. Relative paths are resolved
 *                against `process.cwd()`.
 * @param opts - Optional configuration; see {@link ScanOptions}.
 * @returns Array of {@link SecretFinding}, one per match.
 */
export declare function scanForSecrets(paths: string[], opts?: ScanOptions): SecretFinding[];
/**
 * Scan a single file line-by-line against every rule. Exported for tests that
 * want to bypass directory discovery.
 */
export declare function scanFile(filePath: string, findings: SecretFinding[]): void;
/**
 * A single secret-like match located inside an intention document.
 *
 * Shape mirrors {@link SecretFinding} (same `rule` vocabulary and same
 * `snippet` semantics) so callers can treat both scanner results
 * uniformly. `field` is a JSON-pointer-ish path (e.g. `/production/notes`
 * or `/goals/0`) locating the string leaf that matched. `line` is
 * populated when the scanner can resolve the leaf back to a YAML/JSON
 * source line, and otherwise omitted.
 */
export interface IntentionSecretFinding {
    /** JSON-pointer-ish path to the offending leaf. */
    field: string;
    /** Name of the rule that matched (from the RULES table). */
    pattern: string;
    /** Truncated snippet of the matching value (≤ 120 chars). */
    snippet: string;
    /** 1-indexed source line in the original file, when known. */
    line?: number;
}
/**
 * Structured result of {@link scanIntentionFile}. `ok === true` iff
 * `findings` is empty.
 */
export interface IntentionScanResult {
    ok: boolean;
    findings: IntentionSecretFinding[];
}
/**
 * Scan a single intention file (YAML or JSON) for credential-like
 * content before it is checked in.
 *
 * Reads the file as UTF-8, parses it, walks every string leaf
 * (including strings nested in objects or arrays), and runs each value
 * through the same RULES table used by {@link scanForSecrets}. The
 * returned findings share the same rule names (`aws-access-key`,
 * `github-pat`, ...) so downstream reporters need only one formatter.
 *
 * This function scans exactly one document. A caller wanting to scan a
 * directory of intention files should iterate.
 *
 * @param path - Path to a `.yaml`, `.yml`, or `.json` intention file.
 * @returns `{ ok, findings }` where `ok` is `findings.length === 0`.
 */
export declare function scanIntentionFile(path: string): IntentionScanResult;
//# sourceMappingURL=secrets.d.ts.map