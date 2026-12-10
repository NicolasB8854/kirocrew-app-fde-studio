/**
 * Intention file loader — reads YAML or JSON from disk, validates against
 * `schemas/intention.schema.json`, infers `regulated` from `industry`
 * when unset, and returns a typed Intention.
 *
 * Throws {@link IntentionValidationError} on schema violations with a
 * list of per-field diagnostics. No partial writes or side effects
 * beyond reading the file.
 */
import { type Intention } from "./types.js";
/** Reset cached validator (used by tests). */
export declare function resetIntentionValidator(): void;
/**
 * Parse and validate an intention file.
 *
 * @param path - Path to an intention `.yaml` / `.yml` / `.json` file.
 * @param schemasDir - Path to the directory containing intention.schema.json.
 * @returns A validated, type-checked Intention. `regulated` is inferred
 *          from `industry` when unset and the industry is in
 *          `REGULATED_INDUSTRIES`.
 * @throws IntentionValidationError on any validation failure.
 */
export declare function loadIntention(path: string, schemasDir: string): Intention;
/**
 * Validate an already-parsed intention object without reading from disk.
 * Useful for the MCP `fde_load_intention` tool which receives JSON
 * directly from the agent.
 */
export declare function validateIntention(data: unknown, schemasDir: string, sourcePath?: string): Intention;
//# sourceMappingURL=loader.d.ts.map