/**
 * Path validation utilities — guards against path traversal and directory
 * escape attacks in MCP tool handlers.
 *
 * Addresses threats:
 *   T3 — path traversal in fde_install_assets (engagementDir)
 *   T8 — path traversal in fde_render / fde_install_assets (../../etc/)
 *
 * Invariant: any engagementDir accepted by the MCP server MUST resolve
 * to an absolute path that does NOT escape upward into system directories
 * and does NOT contain traversal sequences after resolution.
 */
export declare class PathValidationError extends Error {
    constructor(message: string);
}
/**
 * Validate and normalize an engagementDir path for safe file operations.
 *
 * Checks:
 * 1. Path must be absolute (no relative paths accepted)
 * 2. Path must not contain traversal sequences after normalization
 * 3. Resolved path must not target blocked system directories
 * 4. If path exists and is a symlink, resolved real path is validated
 * 5. Path must not be a filesystem root (/, C:\)
 *
 * @param rawPath - The engagementDir as provided by the MCP client
 * @returns The validated, resolved absolute path
 * @throws PathValidationError if any check fails
 */
export declare function validateEngagementDir(rawPath: string): string;
/**
 * Validate that a file path stays within a given root directory.
 * Used by fde_get_skill to prevent reading files outside the program tree.
 *
 * Resolves symlinks when the candidate path exists on disk to prevent
 * symlink-based escapes. On case-insensitive filesystems (Windows),
 * comparison is performed in lowercase.
 *
 * @param filePath - The resolved candidate file path
 * @param rootDir - The root directory that filePath must stay within
 * @returns true if the path is safely contained
 */
export declare function isPathContainedIn(filePath: string, rootDir: string): boolean;
//# sourceMappingURL=path-validation.d.ts.map