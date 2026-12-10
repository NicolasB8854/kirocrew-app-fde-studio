import type { IntentionDraft } from './types'

/** Delivery tiers from the FDE workshop, expressed as the goals that drive them. */
export const TIERS: { id: string; label: string; hint: string; goals: string[] }[] = [
  { id: 'poc', label: 'PoC', hint: '1-2 weeks · AI-DLC + App Builder, governance deferred', goals: ['build', 'aidlc', 'prototyping'] },
  { id: 'mvp', label: 'MVP', hint: '3-4 weeks · adds AI-PLC, RAI review, AI Ops when regulated', goals: ['build', 'aidlc', 'responsible-ai'] },
  {
    id: 'production',
    label: 'Production',
    hint: '6-8 weeks · all programs, full RAI + compliance gates',
    goals: ['build', 'aidlc', 'responsible-ai', 'ai-operations', 'resilience'],
  },
]

export const GOAL_LABELS: Record<string, string> = {
  build: 'Build an app',
  aidlc: 'AI-DLC lifecycle',
  'responsible-ai': 'Responsible AI',
  'ai-operations': 'AI Operations',
  prototyping: 'Prototyping',
  resilience: 'Resilience',
  'gen-ai-rollout': 'GenAI rollout',
  other: 'Other',
}

export const INDUSTRY_LABELS: Record<string, string> = {
  'financial-services': 'Financial services',
  healthcare: 'Healthcare',
  'life-sciences': 'Life sciences',
  entertainment: 'Games / entertainment',
  'public-sector': 'Public sector',
  retail: 'Retail',
  manufacturing: 'Manufacturing',
  other: 'Other',
}

/** Industries the kit treats as regulated by default. */
export const REGULATED_BY_DEFAULT = new Set(['financial-services', 'healthcare', 'life-sciences', 'public-sector'])

/** The four customers from the AWS FDE workshop, as one-click starting points. */
export const EXAMPLES: { label: string; draft: IntentionDraft }[] = [
  {
    label: 'KYC verification agent',
    draft: {
      customer: 'any-bank',
      industry: 'financial-services',
      regulated: true,
      goals: ['build', 'aidlc', 'responsible-ai'],
      aimTier: 2,
      notes:
        'Multi-agent KYC verification system: a supervisor agent coordinating specialist agents on Amazon Bedrock AgentCore. Extract data from identity documents, verify identity against sanctions lists, calculate risk scores and produce compliance-ready reports.',
    },
  },
  {
    label: 'Insurance claims processor',
    draft: {
      customer: 'any-insurer',
      industry: 'financial-services',
      regulated: true,
      goals: ['build', 'aidlc', 'responsible-ai'],
      aimTier: 2,
      notes:
        'Multi-agent insurance claims processing: a supervisor agent coordinating specialist agents that classify claims, extract evidence from documents, check policy coverage, flag fraud signals and route decisions to a human adjuster.',
    },
  },
  {
    label: 'Patient triage agent',
    draft: {
      customer: 'any-clinic',
      industry: 'healthcare',
      regulated: true,
      goals: ['build', 'aidlc', 'responsible-ai'],
      aimTier: 2,
      notes:
        'Multi-agent patient triage and clinical assistant: a supervisor agent coordinating specialist agents for symptom intake, guideline retrieval, urgency scoring and clinician hand-off, with PHI protection and human-in-the-loop review.',
    },
  },
  {
    label: 'Supply chain optimisation',
    draft: {
      customer: 'any-manufacturer',
      industry: 'manufacturing',
      regulated: false,
      goals: ['build', 'aidlc', 'responsible-ai'],
      aimTier: 2,
      notes:
        'Multi-agent supply chain optimisation: a supervisor agent coordinating specialist agents for demand forecasting, inventory risk, supplier disruption monitoring and replenishment recommendations.',
    },
  },
]

export const EMPTY_DRAFT: IntentionDraft = {
  customer: '',
  notes: '',
  industry: 'other',
  regulated: false,
  goals: ['build', 'aidlc'],
  aimTier: 2,
}

/** Turn a free-text name into the kit's kebab-case customer id. */
export function toKebab(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
}
