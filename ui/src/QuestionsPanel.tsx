import { useEffect, useMemo, useState } from 'react'
import { Btn, Input } from '@kirocrew/app-sdk/ui'
import { errorCode, errorText } from './api'
import type { AidlcQuestion, QuestionFile } from './types'

/** The last option ("X) Other ...") takes free text instead of its letter. */
function isOther(label: string) {
  return /^other\b/i.test(label)
}

/** A stored answer like "B" or "X: needs EU residency" mapped back to the form. */
function initialChoice(q: AidlcQuestion): { key: string; text: string } {
  const a = q.answer.trim()
  if (!a) return { key: '', text: '' }
  const m = a.match(/^([A-Z])(?:\)|\b)\s*[:\-–]?\s*(.*)$/)
  if (m && q.options.some((o) => o.key === m[1])) return { key: m[1], text: m[2] ?? '' }
  return { key: q.options.length ? '' : '__text', text: a }
}

function composeAnswer(q: AidlcQuestion, key: string, text: string): string {
  if (!q.options.length || key === '__text') return text.trim()
  const opt = q.options.find((o) => o.key === key)
  if (!opt) return ''
  return isOther(opt.label) && text.trim() ? `${key}: ${text.trim()}` : key
}

function FileForm({
  file,
  onSave,
}: {
  file: QuestionFile
  onSave: (answers: Record<string, string>) => Promise<void>
}) {
  const initial = useMemo(() => Object.fromEntries(file.questions.map((q) => [q.index, initialChoice(q)])), [file])
  const [form, setForm] = useState<Record<number, { key: string; text: string }>>(initial)
  const [busy, setBusy] = useState(false)
  const [showAnswered, setShowAnswered] = useState(false)
  useEffect(() => setForm(initial), [initial])

  const dirty = file.questions.filter((q) => composeAnswer(q, form[q.index]?.key ?? '', form[q.index]?.text ?? '') !== q.answer.trim())
  const visible = file.questions.filter((q) => showAnswered || !q.answered)

  async function save() {
    setBusy(true)
    try {
      const answers: Record<string, string> = {}
      for (const q of dirty) answers[q.index] = composeAnswer(q, form[q.index].key, form[q.index].text)
      await onSave(answers)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fds-stack" style={{ gap: 14 }}>
      {visible.map((q) => {
        const f = form[q.index] ?? { key: '', text: '' }
        const set = (patch: Partial<typeof f>) => setForm((cur) => ({ ...cur, [q.index]: { ...f, ...patch } }))
        const selected = q.options.find((o) => o.key === f.key)
        const name = `${file.path}#${q.index}`
        return (
          <fieldset key={q.index} className="fds-q" aria-describedby={`${name}-text`}>
            <legend className="fds-q-title">
              {q.title}
              {q.answered && <span className="fds-rule hit" style={{ marginLeft: 8 }}>answered: {q.answer}</span>}
            </legend>
            {q.text && (
              <p id={`${name}-text`} style={{ margin: '0 0 8px' }}>
                {q.text}
              </p>
            )}
            {q.options.length > 0 ? (
              <div className="fds-stack" style={{ gap: 4 }}>
                {q.options.map((o) => (
                  <label key={o.key} className="fds-opt">
                    <input type="radio" name={name} value={o.key} checked={f.key === o.key} onChange={() => set({ key: o.key })} />
                    <span>
                      <strong>{o.key})</strong> {o.label}
                    </span>
                  </label>
                ))}
                {selected && isOther(selected.label) && (
                  <Input aria-label={`${q.title}: describe your answer`} placeholder="Describe your answer" value={f.text} onChange={(e) => set({ text: e.target.value })} />
                )}
              </div>
            ) : (
              <Input aria-label={`${q.title}: answer`} placeholder="Your answer" value={f.text} onChange={(e) => set({ key: '__text', text: e.target.value })} />
            )}
          </fieldset>
        )
      })}
      <div className="fds-between">
        {file.total > file.open ? (
          <button className="fds-link fds-small" onClick={() => setShowAnswered((v) => !v)}>
            {showAnswered ? 'Hide answered questions' : `Show ${file.total - file.open} answered`}
          </button>
        ) : (
          <span />
        )}
        <Btn primary disabled={dirty.length === 0} busy={busy} onClick={() => void save()}>
          Save {dirty.length || ''} answer{dirty.length === 1 ? '' : 's'} to file
        </Btn>
      </div>
    </div>
  )
}

/**
 * Everything AI-DLC is waiting on in this engagement: open question files,
 * answered in place, plus a button that tells the build session to continue.
 */
export function QuestionsPanel({
  files,
  onAnswer,
  onContinue,
  continueBusy,
}: {
  files: QuestionFile[]
  onAnswer: (file: QuestionFile, answers: Record<string, string>) => Promise<void>
  onContinue: (files: string[]) => void
  continueBusy: boolean
}) {
  const [saved, setSaved] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const open = files.filter((f) => f.open > 0)
  const done = files.filter((f) => f.open === 0)
  const [openPath, setOpenPath] = useState<string | null>(open[0]?.path ?? null)

  useEffect(() => {
    if (!files.some((f) => f.path === openPath)) setOpenPath(open[0]?.path ?? null)
  }, [files, openPath, open])

  async function save(file: QuestionFile, answers: Record<string, string>) {
    setError(null)
    try {
      await onAnswer(file, answers)
      setSaved((s) => (s.includes(file.path) ? s : [...s, file.path]))
    } catch (e) {
      setError(errorCode(e) === 'file_changed' ? 'AI-DLC changed this file meanwhile. It was reloaded; check your answers and save again.' : errorText(e))
    }
  }

  if (files.length === 0) return null
  const total = open.reduce((n, f) => n + f.open, 0)

  return (
    <section className={`fds-card fds-stack ${total ? 'fds-attn' : ''}`} aria-labelledby="fds-waiting">
      <div className="fds-between">
        <h3 className="fds-h" id="fds-waiting" style={{ margin: 0 }}>
          {total ? `Waiting on you · ${total} open question${total === 1 ? '' : 's'}` : 'AI-DLC questions · all answered'}
        </h3>
        {saved.length > 0 && (
          <Btn primary busy={continueBusy} onClick={() => onContinue(saved)}>
            Tell AI-DLC to continue
          </Btn>
        )}
      </div>
      <p className="fds-muted fds-small" style={{ margin: 0 }}>
        AI-DLC asks in question files, never in the chat. Answers are written after the file's <span className="fds-mono">[Answer]:</span> tags, exactly as if you typed them; nothing else in the file changes.
      </p>
      {error && <div className="fds-banner err">{error}</div>}
      {[...open, ...done].map((f) => (
        <details
          key={f.path}
          className="fds-qfile"
          open={openPath === f.path}
          onToggle={(e) => {
            const isOpen = (e.currentTarget as HTMLDetailsElement).open
            if (isOpen) setOpenPath(f.path)
            else if (openPath === f.path) setOpenPath(null)
          }}
        >
          <summary className="fds-between" style={{ cursor: 'pointer' }}>
            <span className="fds-mono">{f.path.replace(/^aidlc-docs\//, '')}</span>
            <span className={`fds-rule ${f.open ? '' : 'hit'}`}>{f.open ? `${f.open}/${f.total} open` : `${f.total} answered`}</span>
          </summary>
          <div style={{ marginTop: 10 }}>
            <FileForm file={f} onSave={(answers) => save(f, answers)} />
          </div>
        </details>
      ))}
    </section>
  )
}
