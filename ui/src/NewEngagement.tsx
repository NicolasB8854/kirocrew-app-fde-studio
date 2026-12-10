import { useEffect, useMemo, useRef, useState } from 'react'
import { Btn, Input, Toggle } from '@kirocrew/app-sdk/ui'
import { errorCode, errorText, type Client } from './api'
import { FolderPicker } from './FolderPicker'
import { ResolutionView } from './ResolutionView'
import { EMPTY_DRAFT, EXAMPLES, GOAL_LABELS, INDUSTRY_LABELS, REGULATED_BY_DEFAULT, TIERS, toKebab } from './presets'
import type { Catalog, IntentionDraft, Preflight, Resolution } from './types'

const TARGET_LABELS: Record<string, string> = {
  kiro: 'Kiro / Kiro Crew',
  claude: 'Claude Code',
  codex: 'Codex',
  cursor: 'Cursor',
  copilot: 'GitHub Copilot',
}

function sameGoals(a: string[], b: string[]) {
  return a.length === b.length && a.every((g) => b.includes(g))
}

export function NewEngagement({
  client,
  catalog,
  onCreated,
  onCancel,
  onOpenExisting,
}: {
  client: Client
  catalog: Catalog
  onCreated: (id: string) => void
  onCancel: () => void
  onOpenExisting: (id: string) => void
}) {
  const [dir, setDir] = useState('')
  const [preflight, setPreflight] = useState<Preflight | null>(null)
  const [preflightError, setPreflightError] = useState<string | null>(null)
  const [draft, setDraft] = useState<IntentionDraft>(EMPTY_DRAFT)
  const [targets, setTargets] = useState<string[]>(['kiro'])
  const [resolution, setResolution] = useState<Resolution | null>(null)
  const [previewError, setPreviewError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [renderError, setRenderError] = useState<string | null>(null)
  const [needsConfirm, setNeedsConfirm] = useState(false)
  const seq = useRef(0)

  // Read-only preflight of the chosen folder.
  useEffect(() => {
    setPreflight(null)
    setPreflightError(null)
    setNeedsConfirm(false)
    if (!dir) return
    client
      .preflight(dir)
      .then((p) => {
        setPreflight(p)
        setDraft((d) => (d.customer ? d : { ...d, customer: toKebab(p.folderName) }))
      })
      .catch((e) => setPreflightError(errorText(e)))
  }, [client, dir])

  // Live resolution: the kit's resolver is deterministic and cheap, so preview on every change.
  useEffect(() => {
    const mine = ++seq.current
    if (!draft.customer || draft.goals.length === 0) {
      setResolution(null)
      setPreviewError(draft.goals.length === 0 ? 'Pick at least one goal' : null)
      return
    }
    const t = setTimeout(() => {
      client
        .preview(draft)
        .then((r) => {
          if (seq.current !== mine) return
          setResolution(r.resolution)
          setPreviewError(null)
        })
        .catch((e) => {
          if (seq.current !== mine) return
          setResolution(null)
          setPreviewError(errorText(e))
        })
    }, 250)
    return () => clearTimeout(t)
  }, [client, draft])

  const tier = useMemo(() => TIERS.find((t) => sameGoals(t.goals, draft.goals))?.id ?? null, [draft.goals])
  const lensIndustries = useMemo(() => new Set(catalog.lenses.map((l) => l.industry)), [catalog])
  const set = <K extends keyof IntentionDraft>(k: K, v: IntentionDraft[K]) => setDraft((d) => ({ ...d, [k]: v }))
  const toggleGoal = (g: string) =>
    setDraft((d) => ({ ...d, goals: d.goals.includes(g) ? d.goals.filter((x) => x !== g) : [...d.goals, g] }))
  const toggleTarget = (t: string) =>
    setTargets((cur) => (cur.includes(t) ? (cur.length > 1 ? cur.filter((x) => x !== t) : cur) : [...cur, t]))

  const canRender = !!dir && !!preflight && !!resolution && !busy && targets.length > 0

  async function submit(allowExisting: boolean) {
    setBusy(true)
    setRenderError(null)
    try {
      const out = await client.create(dir, draft, targets, allowExisting)
      onCreated(out.engagement.id)
    } catch (e) {
      if (errorCode(e) === 'engagement_exists') setNeedsConfirm(true)
      else setRenderError(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fds-split">
      <div className="fds-stack">
        <section className="fds-card fds-stack" aria-labelledby="fds-step1">
          <h3 className="fds-h" id="fds-step1">1 · Project folder</h3>
          <FolderPicker client={client} value={dir} onChange={setDir} />
          {preflightError && <div className="fds-banner err">{preflightError}</div>}
          {preflight && (
            <div className="fds-chips" aria-label="Folder check">
              <span className="fds-rule">{preflight.folderName}</span>
              <span className={`fds-rule ${preflight.git ? 'hit' : ''}`}>{preflight.git ? 'git repo' : 'no git'}</span>
              {preflight.empty && <span className="fds-rule">empty</span>}
              {preflight.kiroDir && <span className="fds-rule">has .kiro/</span>}
              {preflight.aidlcDocs && <span className="fds-rule">has aidlc-docs/</span>}
              {preflight.readme === 'project' && <span className="fds-rule">README kept → kit writes FDE-README.md</span>}
            </div>
          )}
          {preflight?.existingEngagement && (
            <div className="fds-banner warn fds-between">
              <span>This folder already holds an FDE engagement.</span>
              {preflight.registeredId ? (
                <Btn onClick={() => onOpenExisting(preflight.registeredId!)}>Open it</Btn>
              ) : (
                <Btn
                  onClick={async () => {
                    try {
                      const r = await client.importDir(dir)
                      onOpenExisting(r.engagement.id)
                    } catch (e) {
                      setPreflightError(errorText(e))
                    }
                  }}
                >
                  Import it
                </Btn>
              )}
            </div>
          )}
        </section>

        <section className="fds-card fds-stack" aria-labelledby="fds-step2">
          <div className="fds-between">
            <h3 className="fds-h" id="fds-step2" style={{ margin: 0 }}>2 · Intention</h3>
            <label className="fds-row fds-small fds-muted" style={{ gap: 6 }}>
              Start from
              <select
                className="fds-select"
                style={{ width: 'auto' }}
                value=""
                onChange={(e) => {
                  const ex = EXAMPLES.find((x) => x.label === e.target.value)
                  if (ex) setDraft({ ...ex.draft, customer: draft.customer || ex.draft.customer })
                }}
              >
                <option value="">a workshop example…</option>
                {EXAMPLES.map((x) => (
                  <option key={x.label}>{x.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="fds-field">
            <label className="fds-label" htmlFor="fds-notes">
              What does the customer need? (one or two sentences)
            </label>
            <textarea
              id="fds-notes"
              className="fds-textarea"
              placeholder="A multi-agent system where a supervisor agent coordinates specialist agents on Amazon Bedrock AgentCore to …"
              value={draft.notes}
              onChange={(e) => set('notes', e.target.value)}
            />
          </div>

          <div className="fds-row" style={{ alignItems: 'flex-end' }}>
            <div className="fds-field" style={{ flex: '1 1 200px' }}>
              <label className="fds-label" htmlFor="fds-customer">Customer id (kebab-case)</label>
              <Input id="fds-customer" value={draft.customer} onChange={(e) => set('customer', toKebab(e.target.value))} placeholder="any-bank" />
            </div>
            <div className="fds-field" style={{ flex: '1 1 200px' }}>
              <label className="fds-label" htmlFor="fds-industry">Industry</label>
              <select
                id="fds-industry"
                className="fds-select"
                value={draft.industry}
                onChange={(e) => {
                  const industry = e.target.value
                  setDraft((d) => ({ ...d, industry, regulated: REGULATED_BY_DEFAULT.has(industry) }))
                }}
              >
                {catalog.industries.map((i) => (
                  <option key={i} value={i}>
                    {INDUSTRY_LABELS[i] ?? i}
                    {lensIndustries.has(i) ? '  · lens' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="fds-field">
              <span className="fds-label" id="fds-reg">Regulated</span>
              <Toggle checked={draft.regulated} onChange={(v) => set('regulated', v)} label="Regulated" describedBy="fds-reg" />
            </div>
          </div>

          <div className="fds-field">
            <span className="fds-label">Delivery tier</span>
            <div className="fds-row">
              <div className="fds-seg" role="group" aria-label="Delivery tier">
                {TIERS.map((t) => (
                  <button key={t.id} aria-pressed={tier === t.id} onClick={() => set('goals', [...t.goals])} title={t.hint}>
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="fds-muted fds-small">{TIERS.find((t) => t.id === tier)?.hint ?? 'Custom goal set'}</span>
            </div>
          </div>

          <div className="fds-field">
            <span className="fds-label">Goals</span>
            <div className="fds-chips" role="group" aria-label="Goals">
              {catalog.goals.map((g) => (
                <button key={g} className="fds-chip" aria-pressed={draft.goals.includes(g)} onClick={() => toggleGoal(g)}>
                  {GOAL_LABELS[g] ?? g}
                </button>
              ))}
            </div>
          </div>

          <div className="fds-row">
            <div className="fds-field" style={{ flex: '1 1 220px' }}>
              <label className="fds-label" htmlFor="fds-aim">
                AI maturity (AIM tier): {draft.aimTier}
              </label>
              <input id="fds-aim" type="range" min={1} max={5} step={1} value={draft.aimTier} onChange={(e) => set('aimTier', Number(e.target.value))} />
            </div>
            <div className="fds-field" style={{ flex: '1 1 260px' }}>
              <span className="fds-label">Render for</span>
              <div className="fds-chips" role="group" aria-label="Render targets">
                {catalog.targets.map((t) => (
                  <button key={t} className="fds-chip" aria-pressed={targets.includes(t)} onClick={() => toggleTarget(t)}>
                    {TARGET_LABELS[t] ?? t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="fds-stack" style={{ position: 'sticky', top: 0 }}>
        <section className="fds-card fds-stack" aria-labelledby="fds-step3" aria-live="polite">
          <h3 className="fds-h" id="fds-step3">3 · What the kit will activate</h3>
          {!draft.customer && <p className="fds-muted fds-small">Pick a folder or enter a customer id to see the resolution.</p>}
          {previewError && <div className="fds-banner err">{previewError}</div>}
          {resolution && <ResolutionView resolution={resolution} />}
        </section>

        <section className="fds-card fds-stack">
          {renderError && <div className="fds-banner err">{renderError}</div>}
          {needsConfirm && (
            <div className="fds-banner warn fds-stack">
              <span>
                This folder already has an engagement. Re-rendering replaces its intention with this one; files you edited by hand go to
                <span className="fds-mono"> .fde-conflict/</span> instead of being overwritten.
              </span>
              <div className="fds-row">
                <Btn danger onClick={() => void submit(true)} busy={busy}>
                  Re-render with this intention
                </Btn>
                <Btn onClick={() => setNeedsConfirm(false)}>Keep the existing one</Btn>
              </div>
            </div>
          )}
          <div className="fds-between">
            <Btn onClick={onCancel}>Cancel</Btn>
            <Btn primary disabled={!canRender} busy={busy} onClick={() => void submit(false)}>
              Render harness into folder
            </Btn>
          </div>
          <p className="fds-muted fds-small" style={{ margin: 0 }}>
            Writes <span className="fds-mono">.kiro/steering</span>, <span className="fds-mono">.kiro/skills</span>, <span className="fds-mono">state/</span> and{' '}
            <span className="fds-mono">.fde-manifest.json</span> into the folder. Nothing is committed or pushed.
          </p>
        </section>
      </div>
    </div>
  )
}
