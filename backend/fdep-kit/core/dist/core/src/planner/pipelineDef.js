/**
 * Pipeline definition loader — reads `pipelines/*.yaml` into PipelineDef.
 *
 * Requirements: 2.1
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { parse as parseYaml } from "yaml";
const VALID_STAGES = ["intent", "assess", "transform", "ai-native"];
/**
 * Load a pipeline definition from `pipelines/<name>.yaml` under `root`.
 */
export function loadPipelineDef(root, name = "default") {
    // Validate pipeline name: must be alphanumeric + hyphens only (no path separators or traversal)
    if (!/^[a-zA-Z0-9_-]+$/.test(name)) {
        throw new Error(`Invalid pipeline name '${name}': must contain only alphanumeric characters, hyphens, and underscores`);
    }
    const file = resolve(root, "pipelines", `${name}.yaml`);
    if (!existsSync(file)) {
        throw new Error(`Pipeline definition not found: ${file}`);
    }
    const raw = readFileSync(file, "utf-8");
    const parsed = parseYaml(raw);
    if (!Array.isArray(parsed?.stages)) {
        throw new Error(`Pipeline definition '${name}' missing or invalid 'stages' array`);
    }
    const stages = parsed.stages.map((s) => {
        if (!VALID_STAGES.includes(s)) {
            throw new Error(`Unknown stage '${s}' in pipeline '${name}'. Valid: ${VALID_STAGES.join(", ")}`);
        }
        return s;
    });
    const entry = (parsed.entry ?? {});
    return { stages, entry };
}
//# sourceMappingURL=pipelineDef.js.map