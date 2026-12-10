/**
 * Cline / Roo Code platform adapter.
 *
 * Cline consumes rules from `.clinerules/` at the workspace root. Each
 * file is rendered as plain markdown; auto-steering by glob is expressed
 * via a "When working on <glob>" heading so the content is still
 * discoverable without native glob support.
 *
 * Output layout:
 *   .clinerules/<programId>-<steeringId>.md
 *   .clinerules/skills/<programId>-<skillId>.md
 *   .clinerules/engagement.md
 */
import { renderSkillMarkdown, renderSteeringWithGlobHeading, capabilitySet, } from "../_shared/helpers.js";
const CAPABILITIES = {
    AutoSteeringByGlob: false,
    SlashCommands: false,
    FrontmatterDirectives: false,
    MultiFileSteering: true,
    ToolInvocationHooks: false,
};
export const clineAdapter = {
    id: "cline",
    targetDir: ".clinerules",
    style: "file",
    capabilities: capabilitySet({
        AutoSteeringByGlob: false,
        SlashCommands: false,
        FrontmatterDirectives: false,
        MultiFileSteering: true,
        ToolInvocationHooks: false,
    }),
    renderSteering(steering, _ctx) {
        const path = `.clinerules/${steering.programId}-${steering.id}.md`;
        return [renderSteeringWithGlobHeading(steering, path)];
    },
    renderSkill(skill, _ctx) {
        const path = `.clinerules/skills/${skill.programId}-${skill.id}.md`;
        return [renderSkillMarkdown(skill, path)];
    },
    renderSpec(spec, _ctx) {
        const content = [
            `# Engagement: ${spec.engagementId}`,
            "",
            `Current stage: ${spec.currentStage}`,
            "",
            "## Activated programs",
            "",
            ...spec.activatedPrograms.map((p) => `- ${p}`),
            "",
            spec.summary,
        ].join("\n");
        return [{ path: `.clinerules/engagement.md`, content }];
    },
    supports(capability) {
        return CAPABILITIES[capability] === true;
    },
};
//# sourceMappingURL=adapter.js.map