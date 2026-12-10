import { useCallback, useEffect, useState } from 'react'
import { Btn, Input } from '@kirocrew/app-sdk/ui'
import { errorText, type Client } from './api'
import type { FolderListing } from './types'

/**
 * Browse folders under the home directory, one level at a time, or paste a
 * path. Only directories are listed; nothing is read inside them except
 * whether they are a git repo or already hold an engagement.
 */
export function FolderPicker({ client, value, onChange }: { client: Client; value: string; onChange: (dir: string) => void }) {
  const [listing, setListing] = useState<FolderListing | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [typed, setTyped] = useState(value)

  const open = useCallback(
    async (dir?: string) => {
      setError(null)
      try {
        setListing(await client.folders(dir))
      } catch (e) {
        setError(errorText(e))
      }
    },
    [client],
  )

  useEffect(() => {
    void open(undefined)
  }, [open])

  useEffect(() => setTyped(value), [value])

  return (
    <div className="fds-stack">
      <div className="fds-row" style={{ flexWrap: 'nowrap' }}>
        <Input
          aria-label="Project folder path"
          placeholder="/Users/you/Projects/my-repo"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onChange(typed.trim())
          }}
          style={{ flex: 1 }}
        />
        <Btn onClick={() => onChange(typed.trim())} disabled={!typed.trim()}>
          Use path
        </Btn>
      </div>
      {listing && (
        <div className="fds-stack" style={{ gap: 6 }}>
          <div className="fds-between fds-small">
            <span className="fds-mono fds-muted" title={listing.dir}>
              {listing.dir}
            </span>
            {listing.parent && (
              <button className="fds-link fds-small" onClick={() => void open(listing.parent ?? undefined)}>
                ↑ Up
              </button>
            )}
          </div>
          <div className="fds-folders" role="list" aria-label="Folders">
            {listing.folders.length === 0 && <div className="fds-folder fds-muted">No sub-folders</div>}
            {listing.folders.map((f) => (
              <div key={f.path} role="listitem" className="fds-row" style={{ gap: 0, flexWrap: 'nowrap' }}>
                <button
                  className="fds-folder"
                  aria-pressed={value === f.path}
                  onClick={() => onChange(f.path)}
                  onDoubleClick={() => void open(f.path)}
                  title="Click to select, double-click to open"
                >
                  <span aria-hidden>📁</span>
                  <span style={{ flex: 1 }}>{f.name}</span>
                  {f.git && <span className="fds-rule">git</span>}
                  {f.engagement && <span className="fds-rule hit">FDE</span>}
                </button>
                <button className="fds-folder" style={{ width: 'auto' }} aria-label={`Open ${f.name}`} onClick={() => void open(f.path)}>
                  ›
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {error && <div className="fds-banner err">{error}</div>}
    </div>
  )
}
