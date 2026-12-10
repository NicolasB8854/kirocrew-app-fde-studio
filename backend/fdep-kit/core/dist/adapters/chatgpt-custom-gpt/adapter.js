/**
 * ChatGPT Custom GPT platform adapter.
 *
 * Custom GPTs consume a single `instructions.md` plus an `actions/`
 * subtree that OpenAPI-shaped action fragments. This adapter writes
 * file-per-artifact; bundling into a single instructions blob is a
 * downstream build step.
 */
import { renderSkillMarkdown, renderSteeringWithGlobHeading, capabilitySet, } from "../_shared/helpers.js";
const CAPABILITIES = {
    AutoSteeringByGlob: false,
    SlashCommands: false,
    FrontmatterDirectives: false,
    MultiFileSteering: false,
    ToolInvocationHooks: false,
};
export const chatgptCustomGptAdapter = {
    id: "chatgpt-custom-gpt",
    targetDir: ".chatgpt",
    style: "file",
    capabilities: capabilitySet({
        AutoSteeringByGlob: false,
        SlashCommands: false,
        FrontmatterDirectives: false,
        MultiFileSteering: false,
        ToolInvocationHooks: false,
    }),
    renderSteering(steering, _ctx) {
        const path = `.chatgpt/instructions/${steering.programId}-${steering.id}.md`;
        return [renderSteeringWithGlobHeading(steering, path)];
    },
    renderSkill(skill, _ctx) {
        const path = `.chatgpt/actions/${skill.programId}-${skill.id}.md`;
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
        return [{ path: `.chatgpt/engagement.md`, content }];
    },
    supports(capability) {
        return CAPABILITIES[capability] === true;
    },
};
//# sourceMappingURL=adapter.js.map