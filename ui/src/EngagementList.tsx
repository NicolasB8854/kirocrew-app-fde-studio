import { Btn, EmptyState } from '@kirocrew/app-sdk/ui'
import { INDUSTRY_LABELS } from './presets'
import type { EngagementSummary } from './types'

function ago(ts?: string | null) {
  if (!ts) return 'no activity yet'
  const s = Math.max(0, (Date.now() - new Date(ts).getTime()) / 1000)
  if (s < 90) return 'just now'
  if (s < 5400) return `${Math.round(s / 60)} min ago`
  if (s < 129600) return `${Math.round(s / 3600)} h ago`
  return `${Math.round(s / 86400)} d ago`
}

export function EngagementList({ items, onOpen, onNew }: { items: EngagementSummary[]; onOpen: (id: string) => void; onNew: () => void }) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<span style={{ fontSize: 32 }} aria-hidden>🧭</span>}
        title="No engagements yet"
        subtitle="Pick any project folder, describe the customer in one sentence, and FDE Studio renders a governed FDE harness into it."
        action={
          <Btn primary onClick={onNew}>
            New engagement
          </Btn>
        }
      />
    )
  }
  return (
    <div className="fds-grid">
      {items.map((e) => {
        const crit = e.criteria
        const pct = crit && crit.total ? Math.round((crit.met / crit.total) * 100) : 0
        return (
          <div
            key={e.id}
            className="fds-card clickable fds-stack"
            role="button"
            tabIndex={0}
            onClick={() => onOpen(e.id)}
            onKeyDown={(ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault()
                onOpen(e.id)
              }
            }}
            aria-label={`Open engagement ${e.customer ?? e.folderName}`}
          >
            <div className="fds-between">
              <h3 className="fds-title">{e.customer ?? e.folderName}</h3>
              {e.missing ? (
                <span className="fds-rule">folder missing</span>
              ) : e.openQuestions ? (
                <span className="fds-badge" title="AI-DLC is waiting for answers">
                  {e.openQuestions} open question{e.openQuestions === 1 ? '' : 's'}
                </span>
              ) : (
                <span className="fds-muted fds-small">{ago(e.lastActivity)}</span>
              )}
            </div>
            <span className="fds-mono fds-muted" title={e.dir} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {e.dir}
            </span>
            {!e.missing && (
              <>
                <div className="fds-chips">
                  {e.industry && <span className="fds-rule">{INDUSTRY_LABELS[e.industry] ?? e.industry}</span>}
                  {e.regulated && <span className="fds-rule">regulated</span>}
                  <span className="fds-rule">{e.programs?.length ?? 0} programs</span>
                  {(e.lenses ?? []).map((l) => (
                    <span key={l} className="fds-rule hit">
                      {l}
                    </span>
                  ))}
                </div>
                <div className="fds-stack" style={{ gap: 4 }}>
                  <div className="fds-between fds-small">
                    <span>
                      AI-DLC: <strong style={{ textTransform: 'capitalize' }}>{e.aidlc?.currentStage ?? e.aidlc?.activePhase ?? 'not started'}</strong>
                    </span>
                    <span className="fds-muted">
                      exit criteria {crit?.met ?? 0}/{crit?.total ?? 0}
                    </span>
                  </div>
                  <div className="fds-bar" aria-hidden>
                    <span style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}
