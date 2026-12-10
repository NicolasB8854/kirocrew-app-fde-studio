/**
 * Gemini Code Assist platform adapter.
 *
 * Gemini Code Assist reads a `.gemini/styleguide.md`-style single
 * monolith for steering. Skills under `.gemini/skills/`.
 */
import { renderSkillMarkdown, renderSteeringWithGlobHeading, capabilitySet, } from "../_shared/helpers.js";
const CAPABILITIES = {
    AutoSteeringByGlob: false,
    SlashCommands: false,
    FrontmatterDirectives: false,
    MultiFileSteering: true,
    ToolInvocationHooks: false,
};
export const geminiCodeAssistAdapter = {
    id: "gemini-code-assist",
    targetDir: ".gemini",
    style: "file",
    capabilities: capabilitySet({
        AutoSteeringByGlob: false,
        SlashCommands: false,
        FrontmatterDirectives: false,
        MultiFileSteering: true,
        ToolInvocationHooks: false,
    }),
    renderSteering(steering, _ctx) {
        const path = `.gemini/steering/${steering.programId}-${steering.id}.md`;
        return [renderSteeringWithGlobHeading(steering, path)];
    },
    renderSkill(skill, _ctx) {
        const path = `.gemini/skills/${skill.programId}-${skill.id}.md`;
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
        return [{ path: `.gemini/engagement.md`, content }];
    },
    supports(capability) {
        return CAPABILITIES[capability] === true;
    },
};
//# sourceMappingURL=adapter.js.map