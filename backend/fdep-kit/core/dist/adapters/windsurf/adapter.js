/**
 * Windsurf / Cascade platform adapter.
 *
 * Windsurf uses `.windsurf/rules/` for steering and `.windsurf/workflows/`
 * for multi-step skill-like workflows.
 */
import { renderSkillMarkdown, renderSteeringMarkdown, capabilitySet, } from "../_shared/helpers.js";
const CAPABILITIES = {
    AutoSteeringByGlob: true,
    SlashCommands: true,
    FrontmatterDirectives: true,
    MultiFileSteering: true,
    ToolInvocationHooks: false,
};
export const windsurfAdapter = {
    id: "windsurf",
    targetDir: ".windsurf",
    style: "file",
    capabilities: capabilitySet({
        AutoSteeringByGlob: true,
        SlashCommands: true,
        FrontmatterDirectives: true,
        MultiFileSteering: true,
        ToolInvocationHooks: false,
    }),
    renderSteering(steering, _ctx) {
        const path = `.windsurf/rules/${steering.programId}-${steering.id}.md`;
        return [renderSteeringMarkdown(steering, path)];
    },
    renderSkill(skill, _ctx) {
        const path = `.windsurf/workflows/${skill.programId}-${skill.id}.md`;
        return [renderSkillMarkdown(skill, path)];
    },
    renderSpec(spec, _ctx) {
        const content = [
            `# Engagement: ${spec.engagementId}`,
            "",
            `Current stage: ${spec.currentStage}`,
            "",
            ...spec.activatedPrograms.map((p) => `- ${p}`),
            "",
            spec.summary,
        ].join("\n");
        return [{ path: `.windsurf/engagement.md`, content }];
    },
    supports(capability) {
        return CAPABILITIES[capability] === true;
    },
};
//# sourceMappingURL=adapter.js.map