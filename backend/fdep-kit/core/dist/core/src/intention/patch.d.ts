/**
 * Intention patch semantics.
 *
 * Skills (notably the AIM bootstrap skill) and the MCP
 * `fde_patch_intention` tool update a loaded intention incrementally.
 * This module exposes the two documented modes:
 *
 *   - `"replace"`: the patch becomes the new intention wholesale; the
 *     caller still gets schema validation on the way out.
 *   - `"merge"`: deep-merge of subtree objects (`aim`, `cloud`,
 *     `production`, `team`), concat-dedupe of arrays (`goals`,
 *     `team.primaryAgenticPlatforms`), and shallow replace of scalar
 *     fields. The `updatedAt` field is overwritten from the patch if
 *     present, otherwise left as the base value.
 *
 * Both modes are idempotent: applying the same patch twice yields the
 * same result (correctness property P7). The returned intention is
 * re-validated against the schema before it is handed back to the
 * caller.
 */
import type { Intention } from "./types.js";
export type PatchMode = "replace" | "merge";
export type IntentionPatch = Partial<Intention>;
/**
 * Apply a patch to a loaded intention.
 *
 * @param base - The currently loaded intention.
 * @param patch - Partial intention. In `"replace"` mode the patch must
 *                itself be a schema-valid Intention.
 * @param mode - `"merge"` (default) or `"replace"`.
 * @param schemasDir - Path to the schemas directory for re-validation.
 * @returns A schema-valid, re-validated Intention.
 */
export declare function applyIntentionPatch(base: Intention, patch: IntentionPatch, mode: PatchMode, schemasDir: string): Intention;
//# sourceMappingURL=patch.d.ts.map