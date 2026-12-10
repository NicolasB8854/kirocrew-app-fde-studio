/**
 * Page styles. The host does not load an app's CSS file, so the rules are
 * injected once as a <style> element. Every colour comes from the host's
 * theme variables, so the page follows light, dark and custom themes.
 */
const CSS = `
.fds { display:flex; flex-direction:column; min-height:0; flex:1; color:var(--text); }
.fds-body { padding:0 24px 32px; overflow-y:auto; flex:1; min-height:0; }
.fds-row { display:flex; gap:12px; align-items:center; flex-wrap:wrap; }
.fds-between { display:flex; justify-content:space-between; align-items:center; gap:12px; }
.fds-grid { display:grid; gap:14px; grid-template-columns:repeat(auto-fill,minmax(320px,1fr)); }
.fds-split { display:grid; gap:16px; grid-template-columns:minmax(0,1.1fr) minmax(0,1fr); align-items:start; }
@media (max-width: 1100px) { .fds-split { grid-template-columns:1fr; } }
.fds-stack { display:flex; flex-direction:column; gap:12px; }
.fds-muted { color:var(--muted); }
.fds-small { font-size:12px; }
.fds-mono { font-family:var(--mono, ui-monospace, SFMono-Regular, Menlo, monospace); font-size:12px; }
.fds-h { font-size:13px; font-weight:600; color:var(--text-strong, var(--text)); margin:0 0 8px; text-transform:uppercase; letter-spacing:.04em; }
.fds-card { background:var(--card, var(--bg-elevated)); border:1px solid var(--border); border-radius:var(--radius-lg, 12px); padding:16px; }
.fds-card.clickable { cursor:pointer; transition:border-color .15s; }
.fds-card.clickable:hover, .fds-card.clickable:focus-visible { border-color:var(--accent); outline:none; }
.fds-title { font-size:16px; font-weight:600; color:var(--text-strong, var(--text)); margin:0; }
.fds-field { display:flex; flex-direction:column; gap:6px; }
.fds-label { font-size:12px; font-weight:600; color:var(--muted); }
.fds-textarea, .fds-select { width:100%; background:var(--bg-elevated, var(--card)); color:var(--text); border:1px solid var(--border); border-radius:var(--radius-md, 8px); padding:8px 10px; font:inherit; font-size:13px; }
.fds-textarea { min-height:110px; resize:vertical; line-height:1.45; }
.fds-textarea:focus, .fds-select:focus { outline:2px solid var(--accent); outline-offset:-1px; }
.fds-chips { display:flex; flex-wrap:wrap; gap:6px; }
.fds-chip { border:1px solid var(--border); background:transparent; color:var(--text); border-radius:999px; padding:4px 10px; font-size:12px; cursor:pointer; }
.fds-chip[aria-pressed="true"] { background:var(--accent-subtle, var(--bg-accent)); border-color:var(--accent); color:var(--text-strong, var(--text)); }
.fds-chip:focus-visible { outline:2px solid var(--accent); outline-offset:1px; }
.fds-seg { display:inline-flex; border:1px solid var(--border); border-radius:var(--radius-md, 8px); overflow:hidden; }
.fds-seg button { background:transparent; color:var(--text); border:0; padding:6px 12px; font-size:12px; cursor:pointer; }
.fds-seg button + button { border-left:1px solid var(--border); }
.fds-seg button[aria-pressed="true"] { background:var(--accent-subtle, var(--bg-accent)); color:var(--text-strong, var(--text)); font-weight:600; }
.fds-prog { display:flex; gap:10px; align-items:flex-start; padding:8px 0; border-bottom:1px solid var(--border); }
.fds-prog:last-child { border-bottom:0; }
.fds-score { min-width:34px; text-align:center; font-weight:700; font-size:12px; border-radius:6px; padding:2px 4px; background:var(--accent-subtle, var(--bg-accent)); color:var(--text-strong, var(--text)); }
.fds-score.off { background:transparent; border:1px dashed var(--border); color:var(--muted); }
.fds-rule { font-family:var(--mono, ui-monospace, monospace); font-size:11px; padding:1px 6px; border-radius:4px; background:var(--bg-hover, transparent); color:var(--muted); }
.fds-rule.hit { color:var(--ok); }
.fds-folders { max-height:280px; overflow-y:auto; border:1px solid var(--border); border-radius:var(--radius-md, 8px); }
.fds-folder { display:flex; width:100%; gap:8px; align-items:center; padding:7px 10px; background:transparent; border:0; border-bottom:1px solid var(--border); color:var(--text); cursor:pointer; text-align:left; font-size:13px; }
.fds-folder:last-child { border-bottom:0; }
.fds-folder:hover, .fds-folder:focus-visible { background:var(--bg-hover); outline:none; }
.fds-folder[aria-pressed="true"] { background:var(--accent-subtle, var(--bg-accent)); }
.fds-steps { display:flex; flex-direction:column; }
.fds-step { display:grid; grid-template-columns:28px 1fr auto; gap:10px; align-items:center; padding:10px 0; border-bottom:1px solid var(--border); }
.fds-step:last-child { border-bottom:0; }
.fds-dot { width:24px; height:24px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:700; border:1px solid var(--border); color:var(--muted); }
.fds-phases { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
.fds-phase { border:1px solid var(--border); border-radius:var(--radius-md, 8px); padding:10px; }
.fds-phase.active { border-color:var(--accent); background:var(--accent-subtle, transparent); }
.fds-phase.done { border-color:var(--ok); }
.fds-bar { height:6px; border-radius:3px; background:var(--bg-hover, var(--border)); overflow:hidden; }
.fds-bar > span { display:block; height:100%; background:var(--accent); }
.fds-crit { display:flex; gap:8px; align-items:flex-start; padding:6px 0; font-size:13px; }
.fds-history { display:flex; flex-direction:column; gap:6px; max-height:320px; overflow-y:auto; }
.fds-hrow { display:grid; grid-template-columns:150px 1fr; gap:10px; font-size:12px; }
.fds-banner { border-radius:var(--radius-md, 8px); padding:10px 12px; font-size:13px; border:1px solid var(--border); }
.fds-banner.err { border-color:var(--danger); background:var(--danger-subtle, transparent); }
.fds-banner.warn { border-color:var(--warn); background:var(--warn-subtle, transparent); }
.fds-banner.ok { border-color:var(--ok); }
.fds-pre { white-space:pre-wrap; font-family:var(--mono, ui-monospace, monospace); font-size:12px; max-height:360px; overflow:auto; background:var(--bg-hover, transparent); padding:10px; border-radius:var(--radius-md, 8px); margin:0; }
.fds-attn { border-color:var(--accent); box-shadow:0 0 0 1px var(--accent) inset; }
.fds-qfile { border-top:1px solid var(--border); padding-top:10px; }
.fds-qfile > summary { list-style:none; }
.fds-qfile > summary::-webkit-details-marker { display:none; }
.fds-q { border:1px solid var(--border); border-radius:var(--radius-md, 8px); padding:10px 12px; margin:0; }
.fds-q-title { font-weight:600; color:var(--text-strong, var(--text)); padding:0 4px; }
.fds-opt { display:flex; gap:8px; align-items:flex-start; font-size:13px; padding:4px 6px; border-radius:6px; cursor:pointer; }
.fds-opt:hover { background:var(--bg-hover); }
.fds-opt input { margin-top:3px; accent-color:var(--accent); }
.fds-badge { display:inline-flex; align-items:center; gap:4px; border-radius:999px; padding:2px 8px; font-size:11px; font-weight:700; background:var(--accent); color:var(--accent-fg, #111); }
.fds-link { background:none; border:0; color:var(--accent); cursor:pointer; padding:0; font:inherit; }
.fds-link:focus-visible { outline:2px solid var(--accent); }
@media (prefers-reduced-motion: reduce) { .fds-card.clickable { transition:none; } }
`

export function ensureStyles(): void {
  if (typeof document === 'undefined') return
  const id = 'fde-studio-styles'
  if (document.getElementById(id)) return
  const el = document.createElement('style')
  el.id = id
  el.textContent = CSS
  document.head.appendChild(el)
}
