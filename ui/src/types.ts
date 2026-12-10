export interface ProgramInfo {
  id: string
  name: string
  version: string
  summary: string
  tags: string[]
  applicability: { when: string; weight: number }[]
}

export interface LensInfo {
  id: string
  industry: string
  tags: string[]
  overlays: string[]
}

export interface Catalog {
  kit: { version: string; commit: string | null; upstream: string }
  goals: string[]
  industries: string[]
  targets: string[]
  programs: ProgramInfo[]
  lenses: LensInfo[]
}

export interface IntentionDraft {
  customer: string
  notes: string
  industry: string
  regulated: boolean
  goals: string[]
  aimTier: number
}

export interface TraceRow {
  when: string
  weight: number
  matched: boolean
}

export interface ExitCriterion {
  id: string
  description?: string
  check: string
  target?: string | null
}

export interface ActiveProgram {
  id: string
  name: string
  score: number
  trace: TraceRow[]
  skills: number
  steering: number
  exitCriteria: ExitCriterion[]
  overlayedBy: unknown[]
}

export interface Resolution {
  checksum: string
  active: ActiveProgram[]
  inactive: { id: string; name: string; rules: TraceRow[] }[]
  lenses: { id?: string; lensId?: string; [k: string]: unknown }[]
  diagnostics: unknown[]
}

export interface Preflight {
  dir: string
  folderName: string
  empty: boolean
  git: boolean
  kiroDir: boolean
  steering: boolean
  existingEngagement: boolean
  aidlcDocs: boolean
  readme: 'none' | 'kit' | 'project'
  registeredId: string | null
}

export interface FolderListing {
  dir: string
  parent: string | null
  home: string
  folders: { name: string; path: string; git: boolean; engagement: boolean }[]
}

export interface SessionRef {
  slotKey: string
  title: string
  at: string
}

export interface EngagementSummary {
  id: string
  dir: string
  folderName: string
  missing: boolean
  createdAt: string
  updatedAt: string
  targets?: string[]
  sessions?: SessionRef[]
  customer?: string
  industry?: string | null
  regulated?: boolean | null
  goals?: string[]
  notes?: string
  programs?: string[]
  lenses?: string[]
  criteria?: { met: number; total: number }
  aidlc?: { activePhase: string | null; stages: { checked: number; total: number }; currentStage?: string | null }
  openQuestions?: number
  lastActivity?: string | null
}

export interface DeliveryStep {
  command: string
  skill: string
  skillPath: string
  name: string
  description: string
  /** Part of the kit's main delivery flow (working backwards to operations). */
  core?: boolean
}

export interface CriterionStatus {
  program: string
  id: string
  description: string
  check: string
  target: string | null
  status: 'met' | 'open' | 'manual' | 'state'
}

export interface HistoryRow {
  ts: string
  actor?: string
  kind: string
  detail?: Record<string, unknown>
}

export interface AidlcProgress {
  started: boolean
  rulesInstalled: boolean
  phases: { phase: string; files: number }[]
  activePhase: string | null
  stages: { checked: number; total: number }
  currentStage: string | null
}

export interface AidlcQuestion {
  index: number
  title: string
  text: string
  options: { key: string; label: string }[]
  answer: string
  answered: boolean
}

export interface QuestionFile {
  path: string
  sha: string
  modified: string
  total: number
  open: number
  questions: AidlcQuestion[]
}

export interface AuditEntry {
  title: string
  ts: string | null
  lines: string[]
}

export interface EngagementDetail extends EngagementSummary {
  questions?: { open: number; files: QuestionFile[] }
  audit?: AuditEntry[]
  intention?: Record<string, unknown>
  resolution?: {
    activePrograms: { id: string; score: number; trace?: TraceRow[] }[]
    activeLenses?: unknown[]
  }
  currentStage?: string | null
  history?: HistoryRow[]
  steps?: DeliveryStep[]
  exitCriteria?: CriterionStatus[]
  aidlc?: AidlcProgress & EngagementSummary['aidlc']
  readme?: string | null
}

export interface RenderResult {
  engagement: EngagementDetail
  render: {
    report: { written: number; conflicts: unknown[] }
    readme: { readme: string; preserved: boolean }
  }
}
