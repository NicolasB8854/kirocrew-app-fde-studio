import { useCallback, useEffect, useState } from 'react'
import { useChatLauncher } from '@kirocrew/app-sdk'
import { Btn } from '@kirocrew/app-sdk/ui'
import { errorText, type Client } from './api'
import { answeredPrompt, kickoffPrompt, sessionName, stepPrompt } from './prompts'
import { QuestionsPanel } from './QuestionsPanel'
import { GOAL_LABELS, INDUSTRY_LABELS } from './presets'
import type { DeliveryStep, EngagementDetail as Detail, QuestionFile } from './types'

const PHASES = ['inception', 'construction', 'operations'] as const

function fmt(ts?: string | null) {
  if (!ts) return '—'
  const d = new Date(ts)
  return Number.isNaN(d.getTime()) ? ts : d.toLocaleString()
}

function historyLine(row: { kind: string; detail?: Record<string, unknown> }): string {
  const d = row.detail ?? {}
  if (row.kind === 'intention-patched' && Array.isArray(d.fields)) return `Intention patched: ${(d.fields as string[]).join(', ')}${d.reason ? ` — ${d.reason}` : ''}`
  if (row.kind === 'engagement-created') return `Engagement created (${(d.goals as string[] | undefined)?.join(', ') ?? ''})`
  const keys = Object.keys(d)
  return keys.length ? `${row.kind}: ${keys.slice(0, 4).map((k) => `${k}=${JSON.stringify(d[k]).slice(0, 40)}`).join(' · ')}` : row.kind
}

export function EngagementDetail({ client, id, onBack, onForgotten }: { client: Client; id: string; onBack: () => void; onForgotten: () => void }) {
  const [detail, setDetail] = useState<Detail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const { openChat } = useChatLauncher()

  const load = useCallback(async () => {
    try {
      setDetail(await client.get(id))
      setError(null)
    } catch (e) {
      setError(errorText(e))
    }
  }, [client, id])

  useEffect(() => {
    void load()
    const t = setInterval(() => void load(), 15000)
    return () => clearInterval(t)
  }, [load])

  /** Open a chat scoped to the engagement folder, with the prompt staged (not sent). */
  async function launch(step: DeliveryStep | null) {
    if (!detail) return
    const steps = detail.steps ?? []
    const message = step ? stepPrompt(detail, step) : kickoffPrompt(detail, steps)
    await openSession(step?.command ?? 'kickoff', message)
  }

  async function openSession(label: string, message: string) {
    if (!detail) return
    const title = `FDE · ${detail.customer} · ${label}`
    setBusy(label)
    setNotice(null)
    try {
      const created = await client.createSession(sessionName(detail.id, label), title, detail.dir)
      const slotKey = created?.key ?? created?.slot?.key
      if (!slotKey) throw new Error('The gateway did not return a session key')
      await client.rememberSession(detail.id, slotKey, title).catch(() => undefined)
      void load()
      openChat({ slotKey, message, autoSend: false })
    } catch (e) {
      // Fall back to a plain draft chat so the person still gets the prompt.
      setNotice(`Could not create a project-scoped session (${errorText(e)}). Opened a draft chat instead; set its project to ${detail.dir}.`)
      openChat({ message, autoSend: false })
    } finally {
      setBusy(null)
    }
  }

  async function answer(file: QuestionFile, answers: Record<string, string>) {
    try {
      const r = await client.answer(id, file.path, file.sha, answers)
      setDetail((d) => (d ? { ...d, questions: r.questions, openQuestions: r.questions.open } : d))
    } catch (e) {
      void load()
      throw e
    }
  }

  /** Back to the session that asked (the newest one), or a new one in this folder. */
  function continueAfterAnswers(files: string[]) {
    if (!detail) return
    const message = answeredPrompt(detail, files)
    const last = detail.sessions?.[0]
    if (last) openChat({ slotKey: last.slotKey, message, autoSend: false })
    else void openSession('continue', message)
  }

  async function rerender() {
    setBusy('rerender')
    try {
      const out = await client.rerender(id)
      setDetail(out.engagement)
      setNotice(`Re-rendered: ${out.render.report.written} files written, ${out.render.report.conflicts.length} conflicts.`)
    } catch (e) {
      setNotice(errorText(e))
    } finally {
      setBusy(null)
    }
  }

  async function forget() {
    if (!window.confirm('Remove this engagement from FDE Studio? Its files in the folder are kept.')) return
    await client.forget(id)
    onForgotten()
  }

  if (error) return <div className="fds-banner err">{error}</div>
  if (!detail) return <p className="fds-muted">Loading…</p>
  if (detail.missing)
    return (
      <div className="fds-stack">
        <div className="fds-banner warn">
          The folder <span className="fds-mono">{detail.dir}</span> no longer holds this engagement (moved or deleted).
        </div>
        <div className="fds-row">
          <Btn onClick={onBack}>Back</Btn>
          <Btn danger onClick={() => void forget()}>Forget it</Btn>
        </div>
      </div>
    )

  const steps = detail.steps ?? []
  const coreSteps = steps.filter((s) => s.core)
  const moreSteps = steps.filter((s) => !s.core)
  const stepRow = (s: DeliveryStep, label: string) => (
    <div className="fds-step" key={s.command}>
      <span className="fds-dot">{label}</span>
      <div style={{ minWidth: 0 }}>
        <div>
          <span className="fds-mono">{s.command}</span> <strong>{s.name}</strong>
        </div>
        <div className="fds-muted fds-small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
          {s.description}
        </div>
      </div>
      <Btn busy={busy === s.command} onClick={() => void launch(s)} aria-label={`Run ${s.command} in a chat`}>
        Run in chat
      </Btn>
    </div>
  )
  const criteria = detail.exitCriteria ?? []
  const aidlc = detail.aidlc
  const measurable = criteria.filter((c) => c.status === 'met' || c.status === 'open')
  const met = measurable.filter((c) => c.status === 'met').length

  return (
    <div className="fds-stack">
      <div className="fds-between">
        <div className="fds-stack" style={{ gap: 4 }}>
          <button className="fds-link fds-small" onClick={onBack}>
            ← All engagements
          </button>
          <h2 className="fds-title" style={{ fontSize: 20 }}>
            {detail.customer}
          </h2>
          <span className="fds-mono fds-muted">{detail.dir}</span>
        </div>
        <div className="fds-row">
          <Btn primary busy={busy === 'kickoff'} onClick={() => void launch(null)}>
            Start build session
          </Btn>
          <Btn busy={busy === 'rerender'} onClick={() => void rerender()} title="Render again from state/intention.json">
            Re-render
          </Btn>
          <Btn danger onClick={() => void forget()}>
            Forget
          </Btn>
        </div>
      </div>
      {notice && <div className="fds-banner warn">{notice}</div>}
      {detail.notes && <p style={{ margin: 0 }}>{detail.notes}</p>}
      <div className="fds-chips">
        {detail.industry && <span className="fds-rule">{INDUSTRY_LABELS[detail.industry] ?? detail.industry}</span>}
        {detail.regulated && <span className="fds-rule">regulated</span>}
        {(detail.goals ?? []).map((g) => (
          <span key={g} className="fds-rule">
            {GOAL_LABELS[g] ?? g}
          </span>
        ))}
        {(detail.lenses ?? []).map((l) => (
          <span key={l} className="fds-rule hit">
            {l}
          </span>
        ))}
      </div>

      <QuestionsPanel
        files={detail.questions?.files ?? []}
        onAnswer={answer}
        onContinue={continueAfterAnswers}
        continueBusy={busy === 'continue'}
      />

      <div className="fds-split">
        <div className="fds-stack">
          <section className="fds-card">
            <div className="fds-between">
              <h3 className="fds-h">AI-DLC progress</h3>
              {aidlc?.currentStage && <span className="fds-small">Current stage: <strong>{aidlc.currentStage}</strong></span>}
            </div>
            <div className="fds-phases">
              {PHASES.map((p) => {
                const files = aidlc?.phases?.find((x) => x.phase === p)?.files ?? 0
                const isActive = aidlc?.activePhase === p
                const idx = PHASES.indexOf(p)
                const done = aidlc?.activePhase ? PHASES.indexOf(aidlc.activePhase as (typeof PHASES)[number]) > idx : false
                return (
                  <div key={p} className={`fds-phase ${isActive ? 'active' : ''} ${done ? 'done' : ''}`}>
                    <div style={{ textTransform: 'capitalize', fontWeight: 600 }}>{p}</div>
                    <div className="fds-muted fds-small">{files ? `${files} artifact${files === 1 ? '' : 's'}` : 'not started'}</div>
                  </div>
                )
              })}
            </div>
            <div className="fds-muted fds-small" style={{ marginTop: 8 }}>
              {aidlc?.started
                ? `aidlc-state.md: ${aidlc.stages.checked}/${aidlc.stages.total} stages checked`
                : 'aidlc-docs/ appears once Inception starts writing requirements.'}
            </div>
            {aidlc?.started && (detail.questions?.open ?? 0) === 0 && (
              <div className="fds-muted fds-small" style={{ marginTop: 6 }}>
                Stage approvals ("Request Changes" / "Approve &amp; Continue") are asked in the build session's chat.
              </div>
            )}
            {(detail.audit ?? []).length > 0 && (
              <details style={{ marginTop: 10 }}>
                <summary className="fds-small" style={{ cursor: 'pointer' }}>
                  Latest in audit.md: <strong>{detail.audit![0].title}</strong>
                </summary>
                <div className="fds-history" style={{ marginTop: 6 }}>
                  {detail.audit!.map((a, i) => (
                    <div key={`${a.title}-${i}`} className="fds-hrow">
                      <span className="fds-muted">{a.ts ?? '—'}</span>
                      <span>
                        <strong>{a.title}</strong>
                        {a.lines[0] ? <span className="fds-muted"> · {a.lines[0]}</span> : null}
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </section>

          <section className="fds-card">
            <div className="fds-between">
              <h3 className="fds-h">Delivery steps</h3>
              <span className="fds-muted fds-small">Each opens a chat in this folder with the prompt staged</span>
            </div>
            <div className="fds-steps">
              {steps.length === 0 && <p className="fds-muted">No delivery commands found in .kiro/skills/.</p>}
              {coreSteps.map((s, i) => stepRow(s, String(i + 1)))}
            </div>
            {moreSteps.length > 0 && (
              <details style={{ marginTop: 8 }}>
                <summary className="fds-muted fds-small" style={{ cursor: 'pointer' }}>
                  {moreSteps.length} more skills from the active programs
                </summary>
                <div className="fds-steps">{moreSteps.map((s) => stepRow(s, '·'))}</div>
              </details>
            )}
          </section>
        </div>

        <div className="fds-stack">
          <section className="fds-card">
            <div className="fds-between">
              <h3 className="fds-h">Exit criteria</h3>
              <span className="fds-small fds-muted">
                {met}/{measurable.length} checkable met
              </span>
            </div>
            <div className="fds-bar" aria-hidden>
              <span style={{ width: `${measurable.length ? (met / measurable.length) * 100 : 0}%` }} />
            </div>
            <div style={{ marginTop: 8 }}>
              {criteria.map((c) => (
                <div className="fds-crit" key={`${c.program}:${c.id}`}>
                  <span aria-label={c.status} title={c.status}>
                    {c.status === 'met' ? '✅' : c.status === 'open' ? '⬜' : '🔸'}
                  </span>
                  <div>
                    <div>{c.description || c.id}</div>
                    <div className="fds-muted fds-small">
                      {c.program} · {c.check}
                      {c.target ? <span className="fds-mono"> {c.target}</span> : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="fds-card">
            <h3 className="fds-h">Decision log</h3>
            <div className="fds-history">
              {(detail.history ?? [])
                .slice()
                .reverse()
                .map((h, i) => (
                  <div className="fds-hrow" key={`${h.ts}-${i}`}>
                    <span className="fds-muted">{fmt(h.ts)}</span>
                    <span>{historyLine(h)}</span>
                  </div>
                ))}
            </div>
          </section>

          {(detail.sessions ?? []).length > 0 && (
            <section className="fds-card">
              <h3 className="fds-h">Sessions</h3>
              {(detail.sessions ?? []).map((s) => (
                <div className="fds-between" key={s.slotKey} style={{ padding: '4px 0' }}>
                  <span>{s.title || s.slotKey}</span>
                  <button className="fds-link fds-small" onClick={() => openChat({ slotKey: s.slotKey })}>
                    Open
                  </button>
                </div>
              ))}
            </section>
          )}

          {detail.readme && (
            <details className="fds-card">
              <summary style={{ cursor: 'pointer' }}>Engagement README</summary>
              <pre className="fds-pre" style={{ marginTop: 8 }}>
                {detail.readme}
              </pre>
            </details>
          )}
        </div>
      </div>
    </div>
  )
}
