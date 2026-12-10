import type { DeliveryStep, EngagementDetail } from './types'

/**
 * Prompts FDE Studio stages in a project-scoped chat. They are staged, never
 * auto-sent: the person reads them and presses Send, and every AI-DLC gate
 * still stops for them in the conversation.
 */

const CONTEXT_RULES = (dir: string) =>
  [
    `This chat is scoped to the FDE engagement in \`${dir}\`.`,
    'Before you start:',
    `- Call the fde-kit MCP tool \`fde_get_engagement_context\` with engagementDir "${dir}" to load the engagement (intention, active programs, current stage).`,
    '- Read `.fde-manifest.json` and consult the layer references it lists (via `fde_get_skill` with `file`) before you write any design or code. Do not generate AWS patterns from memory.',
    '- The steering files under `.kiro/steering/` apply to everything you do here.',
    '- Stop at every approval gate, question file or confirmation the skill or AI-DLC defines, and wait for my answer. Never approve a gate on my behalf.',
  ].join('\n')

export function stepPrompt(detail: EngagementDetail, step: DeliveryStep): string {
  return [
    `Run the FDE delivery step \`${step.command}\` (${step.name}) for customer "${detail.customer}".`,
    '',
    CONTEXT_RULES(detail.dir),
    '',
    `The step is defined in \`${step.skillPath}\`. Read that file completely and follow it exactly.`,
    'When the step is done, summarise what was produced (with file paths) and name the next delivery step.',
  ].join('\n')
}

/** Staged after the person answered a question file in Studio. */
export function answeredPrompt(detail: EngagementDetail, files: string[]): string {
  return [
    `I answered the AI-DLC questions in ${files.map((f) => `\`${f}\``).join(', ')} for customer "${detail.customer}".`,
    '',
    `Read the answers from the file${files.length === 1 ? '' : 's'}, check them for ambiguities or contradictions as the AI-DLC rules require, log them in \`aidlc-docs/audit.md\`, and continue the current stage.`,
    'If anything is unclear, add follow-up questions to a question file and stop again; do not ask in the chat.',
  ].join('\n')
}

export function kickoffPrompt(detail: EngagementDetail, steps: DeliveryStep[]): string {
  const flow = steps.map((s) => `${s.command}`).join(' → ')
  const first = steps[0]
  return [
    `Let's run the FDE engagement for customer "${detail.customer}" in this project.`,
    '',
    CONTEXT_RULES(detail.dir),
    '',
    `The delivery flow rendered for this engagement is: ${flow || '(no delivery commands found)'}.`,
    first
      ? `Start with \`${first.command}\`: read \`${first.skillPath}\` and follow it.`
      : 'Describe the active orchestration first, then propose where to start.',
    'Work one step at a time and tell me which step comes next before you move on.',
  ].join('\n')
}

/** A session key the gateway accepts: short, ASCII, unique per click. */
export function sessionName(engagementId: string, step?: string): string {
  const s = (step ?? 'kickoff').replace(/^\//, '').replace(/[^A-Za-z0-9-]+/g, '-').slice(0, 40)
  return `fde-${engagementId}-${s}-${Date.now().toString(36)}`
}
