/**
 * Aider platform adapter.
 *
 * Aider consumes a single `CONVENTIONS.md` plus `.aider.conf.yml` at the
 * workspace root. Steering files are concatenated into CONVENTIONS.md
 * with "When working on" headings for discoverability.
 */
import { renderSkillMarkdown, renderSteeringWithGlobHeading, capabilitySet, } from "../_shared/helpers.js";
const CAPABILITIES = {
    AutoSteeringByGlob: false,
    SlashCommands: false,
    FrontmatterDirectives: false,
    MultiFileSteering: false,
    ToolInvocationHooks: false,
};
export const aiderAdapter = {
    id: "aider",
    targetDir: ".aider",
    style: "file",
    capabilities: capabilitySet({
        AutoSteeringByGlob: false,
        SlashCommands: false,
        FrontmatterDirectives: false,
        MultiFileSteering: false,
        ToolInvocationHooks: false,
    }),
    renderSteering(steering, _ctx) {
        // Write one file per steering for traceability; a downstream build step
        // can concatenate them into CONVENTIONS.md. We additionally emit a stub
        // CONVENTIONS.md entry per steering to make the heading discoverable.
        const path = `.aider/steering/${steering.programId}-${steering.id}.md`;
        return [renderSteeringWithGlobHeading(steering, path)];
    },
    renderSkill(skill, _ctx) {
        const path = `.aider/skills/${skill.programId}-${skill.id}.md`;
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
        return [{ path: `.aider/engagement.md`, content }];
    },
    supports(capability) {
        return CAPABILITIES[capability] === true;
    },
};
//# sourceMappingURL=adapter.js.map