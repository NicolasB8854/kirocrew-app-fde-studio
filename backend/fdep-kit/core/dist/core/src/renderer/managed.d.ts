/**
 * FDE_MANAGED header system — writes files with a content hash header,
 * detects manual edits on re-render, and routes conflicts to `.fde-conflict/`.
 *
 * Requirements: 4.6, 4.7, 9.4, 9.5, 11.5
 */
export interface ManagedFile {
    /** Relative path from the engagement root. */
    path: string;
    /** Rendered body content (without the FDE_MANAGED header). */
    content: string;
}
export interface ConflictEntry {
    /** Original target path. */
    targetPath: string;
    /** Where the conflict file was written (if applicable). */
    conflictPath?: string;
    /** Reason for the conflict. */
    reason: "hash-mismatch" | "non-managed-exists";
}
export interface RenderReport {
    written: string[];
    skipped: string[];
    conflicts: ConflictEntry[];
}
export declare function contentHash(body: string): string;
export declare function buildHeader(hash: string): string;
export declare function parseHeader(line: string): {
    hash: string;
} | undefined;
/**
 * Write a managed file with an FDE_MANAGED header.
 *
 * Behaviour:
 * 1. If the target does not exist → write header + body, record in report.written.
 * 2. If the target exists with a valid FDE_MANAGED header and its body still
 *    matches the header hash (not hand-edited) → overwrite with the new
 *    content, record in report.written.
 * 3. If the target exists with a valid FDE_MANAGED header but its body no
 *    longer matches the header hash (manual edit detected) → do NOT
 *    overwrite, record conflict.
 * 4. If the target exists WITHOUT an FDE_MANAGED header (non-managed file)
 *    → write to `.fde-conflict/` sibling, record conflict.
 */
export declare function writeManaged(file: ManagedFile, baseDir: string, report: RenderReport): void;
//# sourceMappingURL=managed.d.ts.map