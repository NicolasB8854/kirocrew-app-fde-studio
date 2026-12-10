import { describe, expect, it } from 'vitest'
import { kickoffPrompt, sessionName, stepPrompt } from './prompts'
import { toKebab } from './presets'
import type { DeliveryStep, EngagementDetail } from './types'

const detail = {
  id: 'ab12cd34',
  dir: '/Users/me/Projects/kyc',
  folderName: 'kyc',
  missing: false,
  createdAt: '',
  updatedAt: '',
  customer: 'any-bank',
} as EngagementDetail

const steps: DeliveryStep[] = [
  { command: '/facilitate-working', skill: 'ai-plc-facilitate-working-backwards', skillPath: '.kiro/skills/ai-plc-facilitate-working-backwards/SKILL.md', name: 'Working backwards', description: '' },
  { command: '/aidlc-inception', skill: 'aws-aidlc-start-inception', skillPath: '.kiro/skills/aws-aidlc-start-inception/SKILL.md', name: 'Start inception', description: '' },
]

describe('prompts', () => {
  it('step prompt names the command, the skill file and the engagement folder', () => {
    const p = stepPrompt(detail, steps[1])
    expect(p).toContain('/aidlc-inception')
    expect(p).toContain('.kiro/skills/aws-aidlc-start-inception/SKILL.md')
    expect(p).toContain('engagementDir "/Users/me/Projects/kyc"')
    expect(p).toMatch(/Never approve a gate on my behalf/)
  })

  it('kickoff prompt lists the flow and starts at the first step', () => {
    const p = kickoffPrompt(detail, steps)
    expect(p).toContain('/facilitate-working → /aidlc-inception')
    expect(p).toContain('Start with `/facilitate-working`')
  })

  it('session names are gateway-safe', () => {
    const n = sessionName('ab12cd34', '/aidlc-inception')
    expect(n).toMatch(/^fde-ab12cd34-aidlc-inception-[a-z0-9]+$/)
  })

  it('toKebab normalises customer ids', () => {
    expect(toKebab('Müller & Söhne GmbH')).toBe('muller-sohne-gmbh')
    expect(toKebab('  --Any Bank--  ')).toBe('any-bank')
  })
})
