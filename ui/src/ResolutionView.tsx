import type { Resolution } from './types'

function lensName(l: Resolution['lenses'][number]): string {
  return String(l.id ?? l.lensId ?? JSON.stringify(l))
}

/** Which programs the kit activates for an intention, and why. */
export function ResolutionView({ resolution, compact = false }: { resolution: Resolution; compact?: boolean }) {
  return (
    <div className="fds-stack">
      <div className="fds-row">
        <strong>{resolution.active.length} programs active</strong>
        {resolution.lenses.map((l) => (
          <span key={lensName(l)} className="fds-chip" aria-pressed="true" role="note">
            Lens: {lensName(l).replace(/-lens$/, '')}
          </span>
        ))}
        {resolution.lenses.length === 0 && <span className="fds-muted fds-small">No industry lens</span>}
      </div>
      <div role="list" aria-label="Active programs">
        {resolution.active.map((p) => (
          <div className="fds-prog" role="listitem" key={p.id}>
            <span className="fds-score" title="Activation weight">{p.score}</span>
            <div style={{ minWidth: 0 }}>
              <div>
                <strong>{p.name}</strong> <span className="fds-muted fds-small">{p.id}</span>
              </div>
              {!compact && (
                <div className="fds-chips" style={{ marginTop: 4 }}>
                  {p.trace
                    .filter((t) => t.matched)
                    .map((t) => (
                      <span key={t.when} className="fds-rule hit" title={`weight ${t.weight}`}>
                        ✓ {t.when}
                      </span>
                    ))}
                </div>
              )}
              <div className="fds-muted fds-small" style={{ marginTop: 2 }}>
                {p.skills} skills · {p.steering} steering · {p.exitCriteria.length} exit criteria
              </div>
            </div>
          </div>
        ))}
      </div>
      {resolution.inactive.length > 0 && (
        <details>
          <summary className="fds-muted fds-small" style={{ cursor: 'pointer' }}>
            {resolution.inactive.length} program{resolution.inactive.length === 1 ? '' : 's'} stay dark
          </summary>
          {resolution.inactive.map((p) => (
            <div className="fds-prog" key={p.id}>
              <span className="fds-score off">–</span>
              <div>
                <div>
                  <strong>{p.name}</strong> <span className="fds-muted fds-small">{p.id}</span>
                </div>
                <div className="fds-chips" style={{ marginTop: 4 }}>
                  {p.rules.map((r) => (
                    <span key={r.when} className="fds-rule" title={`weight ${r.weight}, not matched`}>
                      ✗ {r.when}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </details>
      )}
    </div>
  )
}
