/**
 * FDE Studio — dashboard page. The host renders this module's DEFAULT export.
 *
 * Three views share one page: the engagement list, the new-engagement
 * wizard (folder + intention + live resolution), and an engagement's detail
 * (AI-DLC progress, delivery steps, exit criteria, decision log). The view is
 * mirrored in the URL query so a reload or a shared link lands on it.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAppApi, useNavBadge } from '@kirocrew/app-sdk'
import { Btn, PageHeader } from '@kirocrew/app-sdk/ui'
import { client as makeClient, errorText } from './api'
import { EngagementDetail } from './EngagementDetail'
import { EngagementList } from './EngagementList'
import { NewEngagement } from './NewEngagement'
import { ensureStyles } from './styles'
import type { Catalog, EngagementSummary } from './types'

ensureStyles()

type View = { kind: 'list' } | { kind: 'new' } | { kind: 'detail'; id: string }

function readView(): View {
  if (typeof window === 'undefined') return { kind: 'list' }
  const p = new URLSearchParams(window.location.search)
  const id = p.get('engagement')
  if (id && /^[A-Za-z0-9-]{1,64}$/.test(id)) return { kind: 'detail', id }
  if (p.get('view') === 'new') return { kind: 'new' }
  return { kind: 'list' }
}

function writeView(v: View) {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  url.searchParams.delete('engagement')
  url.searchParams.delete('view')
  if (v.kind === 'detail') url.searchParams.set('engagement', v.id)
  if (v.kind === 'new') url.searchParams.set('view', 'new')
  window.history.replaceState(window.history.state, '', url)
}

export default function FdeStudio() {
  const api = useAppApi()
  const client = useMemo(() => makeClient(api), [api])
  const [view, setViewState] = useState<View>(readView)
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [items, setItems] = useState<EngagementSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const setView = useCallback((v: View) => {
    setViewState(v)
    writeView(v)
  }, [])

  const refresh = useCallback(async () => {
    try {
      const [c, l] = await Promise.all([client.catalog(), client.list()])
      setCatalog(c)
      setItems(l.engagements)
      setError(null)
    } catch (e) {
      setError(errorText(e))
    }
  }, [client])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (view.kind === 'list') void refresh()
  }, [view, refresh])

  // Sidebar badge: how many AI-DLC questions wait on the person, across engagements.
  const setBadge = useNavBadge()
  useEffect(() => {
    const open = (items ?? []).reduce((n, e) => n + (e.openQuestions ?? 0), 0)
    setBadge(open)
  }, [items, setBadge])
  useEffect(() => {
    const t = setInterval(() => void client.list().then((l) => setItems(l.engagements)).catch(() => undefined), 30000)
    return () => clearInterval(t)
  }, [client])

  const subtitle = catalog
    ? `FDE Delivery Kit ${catalog.kit.version} · ${catalog.programs.length} programs · ${catalog.lenses.length} industry lenses · AI-DLC built in`
    : 'Turn one sentence into a governed FDE harness, in any project'

  return (
    <div className="fds">
      <PageHeader
        title="FDE Studio"
        subtitle={subtitle}
        actions={
          view.kind === 'list' ? (
            <Btn primary onClick={() => setView({ kind: 'new' })} disabled={!catalog}>
              New engagement
            </Btn>
          ) : undefined
        }
      />
      <div className="fds-body">
        {error && (
          <div className="fds-banner err fds-between" role="alert">
            <span>FDE Studio's backend did not answer: {error}</span>
            <Btn onClick={() => void refresh()}>Retry</Btn>
          </div>
        )}
        {view.kind === 'list' && items && (
          <EngagementList items={items} onOpen={(id) => setView({ kind: 'detail', id })} onNew={() => setView({ kind: 'new' })} />
        )}
        {view.kind === 'list' && !items && !error && <p className="fds-muted">Loading…</p>}
        {view.kind === 'new' && catalog && (
          <NewEngagement
            client={client}
            catalog={catalog}
            onCreated={(id) => setView({ kind: 'detail', id })}
            onOpenExisting={(id) => setView({ kind: 'detail', id })}
            onCancel={() => setView({ kind: 'list' })}
          />
        )}
        {view.kind === 'detail' && (
          <EngagementDetail client={client} id={view.id} onBack={() => setView({ kind: 'list' })} onForgotten={() => setView({ kind: 'list' })} />
        )}
      </div>
    </div>
  )
}
