import type { AppApi } from '@kirocrew/app-sdk'
import type {
  Catalog,
  EngagementDetail,
  EngagementSummary,
  FolderListing,
  IntentionDraft,
  Preflight,
  QuestionFile,
  RenderResult,
  Resolution,
  SessionRef,
} from './types'

export const APP_NAME = 'fde-studio'
/** The gateway's reverse proxy to this app's own backend process. */
export const BASE = `/apps/${APP_NAME}/api`

/** Pull a readable message out of an AppApiError (`API <status>: <json body>`). */
export function errorText(e: unknown): string {
  const body = (e as { body?: string })?.body
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body)
      if (parsed?.message) return String(parsed.message)
    } catch {
      /* not JSON */
    }
  }
  return e instanceof Error ? e.message : String(e)
}

export function errorCode(e: unknown): string | null {
  const body = (e as { body?: string })?.body
  if (typeof body !== 'string') return null
  try {
    return JSON.parse(body)?.error ?? null
  } catch {
    return null
  }
}

const q = (dir: string) => `?dir=${encodeURIComponent(dir)}`

export function client(api: AppApi) {
  return {
    catalog: () => api.get<Catalog>(`${BASE}/catalog`),
    preview: (intention: IntentionDraft) =>
      api.post<{ intention: Record<string, unknown>; resolution: Resolution }>(`${BASE}/preview`, { intention }),
    folders: (dir?: string) => api.get<FolderListing>(`${BASE}/fs${dir ? q(dir) : ''}`),
    preflight: (dir: string) => api.get<Preflight>(`${BASE}/preflight${q(dir)}`),
    list: () => api.get<{ engagements: EngagementSummary[] }>(`${BASE}/engagements`),
    get: (id: string) => api.get<EngagementDetail>(`${BASE}/engagements/${id}`),
    create: (dir: string, intention: IntentionDraft, targets: string[], allowExisting = false) =>
      api.post<RenderResult>(`${BASE}/engagements`, { dir, intention, targets, allowExisting }),
    importDir: (dir: string) => api.post<{ engagement: EngagementSummary }>(`${BASE}/engagements/import`, { dir }),
    rerender: (id: string, targets?: string[]) => api.post<RenderResult>(`${BASE}/engagements/${id}/rerender`, { targets }),
    answer: (id: string, file: string, sha: string, answers: Record<string, string>) =>
      api.post<{ changed: number; sha: string; questions: { open: number; files: QuestionFile[] } }>(`${BASE}/engagements/${id}/answers`, {
        file,
        sha,
        answers,
      }),
    forget: (id: string) => api.del<{ removed: boolean }>(`${BASE}/engagements/${id}`),
    rememberSession: (id: string, slotKey: string, title: string) =>
      api.post<{ sessions: SessionRef[] }>(`${BASE}/engagements/${id}/session`, { slotKey, title }),
    /** A new chat session scoped to the engagement's folder. */
    createSession: (name: string, title: string, project: string) =>
      api.post<{ key?: string; slot?: { key?: string } }>('/api/chat/slots', { name, title, project }),
  }
}

export type Client = ReturnType<typeof client>
