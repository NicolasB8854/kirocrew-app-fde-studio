/**
 * Helpers to load steering and skill artifact files (markdown + frontmatter)
 * from disk after program manifests have been validated.
 */
import { readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
function parseFrontmatter(content) {
    const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!match)
        return { meta: {}, body: content };
    const meta = (parseYaml(match[1]) ?? {});
    return { meta, body: match[2] };
}
/** Load a steering file from disk. Throws on missing required fields. */
export function loadSteeringFile(filePath) {
    const raw = readFileSync(filePath, "utf-8");
    const { meta, body } = parseFrontmatter(raw);
    const id = String(meta.id ?? "");
    const description = meta.description !== undefined ? String(meta.description) : undefined;
    const inclusion = (meta.inclusion ?? "always");
    const priority = Number(meta.priority ?? 50);
    const match = meta.match !== undefined ? String(meta.match) : undefined;
    if (!id) {
        throw new Error(`Steering file missing 'id' field: ${filePath}`);
    }
    return { id, description, inclusion, match, priority, body };
}
/** Load a skill file from disk. Throws on missing required fields. */
export function loadSkillFile(filePath) {
    const raw = readFileSync(filePath, "utf-8");
    const { meta, body } = parseFrontmatter(raw);
    const id = String(meta.id ?? "");
    const name = String(meta.name ?? id);
    const description = String(meta.description ?? "");
    const trigger = (meta.trigger ?? { kind: "command", phrase: `/${id}` });
    if (!id) {
        throw new Error(`Skill file missing 'id' field: ${filePath}`);
    }
    return {
        id,
        name,
        description,
        trigger,
        body,
        inputs: meta.inputs,
        outputs: meta.outputs,
        steeringRefs: meta.steeringRefs,
    };
}
//# sourceMappingURL=artifacts.js.map