'use client'

import { useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge, Field, GhostButton, GoldButton, Modal, Panel, inputClass, trackTitle } from './ui'

interface Release {
  id: string
  title: string
  artist: string
  type: 'album' | 'ep' | 'mixtape' | 'single'
  year: number
  releaseDate: string
  cover: string
  description: string
  status: 'published' | 'draft'
  links: { spotify: string; appleMusic: string; youtube: string; other: string }
  trackKeys: string[]
  createdAt: string
  updatedAt: string
}
interface Track {
  key: string
  meta: { title?: string }
}

const blank = (): Release => ({
  id: '',
  title: '',
  artist: 'P Yungin',
  type: 'single',
  year: new Date().getFullYear(),
  releaseDate: new Date().toISOString().slice(0, 10),
  cover: '',
  description: '',
  status: 'draft',
  links: { spotify: '', appleMusic: '', youtube: '', other: '' },
  trackKeys: [],
  createdAt: '',
  updatedAt: '',
})

export function ReleasesPanel() {
  const [releases, setReleases] = useState<Release[]>([])
  const [tracks, setTracks] = useState<Track[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [draft, setDraft] = useState<Release | null>(null)
  const [trackQuery, setTrackQuery] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const [r, t] = await Promise.all([
        fetch('/api/releases').then((res) => res.json()),
        fetch('/api/tracks').then((res) => res.json()),
      ])
      setReleases(r.releases ?? [])
      setTracks(t.tracks ?? [])
    } catch {
      setStatus('Could not load releases.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const pickable = useMemo(() => {
    const q = trackQuery.trim().toLowerCase()
    return q ? tracks.filter((t) => trackTitle(t).toLowerCase().includes(q) || t.key.toLowerCase().includes(q)) : tracks
  }, [tracks, trackQuery])

  const save = async () => {
    if (!draft) return
    if (!draft.title.trim()) {
      setStatus('Add a title first.')
      return
    }
    const editing = Boolean(draft.id)
    const res = await fetch('/api/releases', {
      method: editing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setStatus(data.error ?? 'The release was not saved.')
      return
    }
    setDraft(null)
    setStatus(editing ? 'Release updated.' : 'Release created.')
    load()
  }

  const remove = async (release: Release) => {
    if (!confirm(`Delete the release "${release.title}"? The audio files stay in the library.`)) return
    const res = await fetch(`/api/releases?id=${encodeURIComponent(release.id)}`, { method: 'DELETE' })
    if (!res.ok) {
      setStatus('The release was not deleted.')
      return
    }
    setStatus('Release deleted.')
    load()
  }

  const toggleTrack = (key: string) => {
    if (!draft) return
    const has = draft.trackKeys.includes(key)
    setDraft({
      ...draft,
      trackKeys: has ? draft.trackKeys.filter((k) => k !== key) : [...draft.trackKeys, key],
    })
  }

  return (
    <div className="space-y-5">
      <Panel
        title={`Releases · ${releases.length}`}
        actions={
          <GoldButton onClick={() => setDraft(blank())}>
            <span className="flex items-center gap-2">
              <Plus className="h-4 w-4" /> New release
            </span>
          </GoldButton>
        }
      >
        {status && <p className="mb-3 border border-[#C9A84C]/30 bg-[#C9A84C]/10 px-3 py-2 text-xs text-[#C9A84C]">{status}</p>}
        {loading ? (
          <p className="text-sm text-white/40">Loading releases…</p>
        ) : releases.length === 0 ? (
          <p className="text-sm text-white/40">No releases yet. Make the first one.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {releases.map((r) => (
              <article key={r.id} className="group border border-white/10 bg-[#0d0d0d]">
                <div className="relative aspect-square bg-black/60">
                  {r.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.cover} alt={r.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-white/25">No cover</div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                    <button onClick={() => setDraft({ ...r })} className="bg-white/15 p-2 hover:bg-white/25" title="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => remove(r)} className="bg-red-500/25 p-2 hover:bg-red-500/40" title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="space-y-1 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold">{r.title}</p>
                    <Badge tone={r.status === 'published' ? 'good' : 'warn'}>{r.status}</Badge>
                  </div>
                  <p className="text-[11px] uppercase tracking-wider text-white/35">
                    {r.type} · {r.year} · {r.trackKeys.length} tracks
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-[#C9A84C]">
                    {r.links.spotify && <a href={r.links.spotify} target="_blank" rel="noreferrer">Spotify</a>}
                    {r.links.appleMusic && <a href={r.links.appleMusic} target="_blank" rel="noreferrer">Apple</a>}
                    {r.links.youtube && <a href={r.links.youtube} target="_blank" rel="noreferrer">YouTube</a>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Panel>

      {draft && (
        <Modal title={draft.id ? 'Edit release' : 'New release'} onClose={() => setDraft(null)}>
          <div className="space-y-3">
            <Field label="Title">
              <input className={inputClass} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Type">
                <select
                  className={inputClass}
                  value={draft.type}
                  onChange={(e) => setDraft({ ...draft, type: e.target.value as Release['type'] })}
                >
                  <option value="single">Single</option>
                  <option value="ep">EP</option>
                  <option value="album">Album</option>
                  <option value="mixtape">Mixtape</option>
                </select>
              </Field>
              <Field label="Year">
                <input
                  type="number"
                  className={inputClass}
                  value={draft.year}
                  onChange={(e) => setDraft({ ...draft, year: Number(e.target.value) })}
                />
              </Field>
              <Field label="Release date">
                <input
                  type="date"
                  className={inputClass}
                  value={draft.releaseDate}
                  onChange={(e) => setDraft({ ...draft, releaseDate: e.target.value })}
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Status">
                <select
                  className={inputClass}
                  value={draft.status}
                  onChange={(e) => setDraft({ ...draft, status: e.target.value as Release['status'] })}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </Field>
              <Field label="Cover image URL">
                <input className={inputClass} value={draft.cover} onChange={(e) => setDraft({ ...draft, cover: e.target.value })} placeholder="/images/album-kamrein.jpg" />
              </Field>
            </div>
            <Field label="Description">
              <textarea
                className={`${inputClass} h-20 resize-none`}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Spotify link">
                <input className={inputClass} value={draft.links.spotify} onChange={(e) => setDraft({ ...draft, links: { ...draft.links, spotify: e.target.value } })} />
              </Field>
              <Field label="Apple Music link">
                <input className={inputClass} value={draft.links.appleMusic} onChange={(e) => setDraft({ ...draft, links: { ...draft.links, appleMusic: e.target.value } })} />
              </Field>
              <Field label="YouTube link">
                <input className={inputClass} value={draft.links.youtube} onChange={(e) => setDraft({ ...draft, links: { ...draft.links, youtube: e.target.value } })} />
              </Field>
            </div>

            <div className="border border-white/10">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Tracks · {draft.trackKeys.length} chosen
                </p>
                <input
                  className="w-40 border border-white/10 bg-white/5 px-2 py-1 text-xs outline-none focus:border-[#C9A84C]"
                  placeholder="Search library…"
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                />
              </div>
              <ul className="max-h-56 overflow-y-auto">
                {pickable.map((t) => (
                  <li key={t.key}>
                    <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-xs hover:bg-white/5">
                      <input
                        type="checkbox"
                        checked={draft.trackKeys.includes(t.key)}
                        onChange={() => toggleTrack(t.key)}
                        className="accent-[#C9A84C]"
                      />
                      <span className="truncate">{trackTitle(t)}</span>
                    </label>
                  </li>
                ))}
                {pickable.length === 0 && <li className="px-3 py-2 text-xs text-white/30">No tracks in the library.</li>}
              </ul>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <GhostButton onClick={() => setDraft(null)}>Cancel</GhostButton>
              <GoldButton onClick={save}>{draft.id ? 'Save changes' : 'Create release'}</GoldButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
