'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Copy, Pause, Pencil, Play, Trash2, Upload, X } from 'lucide-react'
import { Badge, Field, GhostButton, GoldButton, Modal, Panel, bytes, day, inputClass, trackTitle } from './ui'

interface Track {
  key: string
  size: number
  uploaded: string | null
  etag: string
  meta: { title?: string; artist?: string; notes?: string; releaseId?: string }
}
interface Release {
  id: string
  title: string
}

const audioUrl = (key: string) =>
  `/api/audio/${key.split('/').map(encodeURIComponent).join('/')}`

export function MusicPanel() {
  const [tracks, setTracks] = useState<Track[]>([])
  const [totalBytes, setTotalBytes] = useState(0)
  const [releases, setReleases] = useState<Release[]>([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [playing, setPlaying] = useState<string | null>(null)
  const [editing, setEditing] = useState<Track | null>(null)
  const [form, setForm] = useState({ title: '', artist: '', notes: '', releaseId: '' })
  const [folder, setFolder] = useState('')
  const [uploading, setUploading] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const [t, r] = await Promise.all([
        fetch('/api/tracks').then((res) => res.json()),
        fetch('/api/releases').then((res) => res.json()),
      ])
      setTracks(t.tracks ?? [])
      setTotalBytes(t.totalBytes ?? 0)
      setReleases(r.releases ?? [])
    } catch {
      setStatus('Could not load the library.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return tracks
    return tracks.filter(
      (t) =>
        t.key.toLowerCase().includes(q) ||
        (t.meta.title ?? '').toLowerCase().includes(q) ||
        (t.meta.artist ?? '').toLowerCase().includes(q)
    )
  }, [tracks, query])

  const play = (key: string) => {
    if (playing === key) {
      audioRef.current?.pause()
      setPlaying(null)
      return
    }
    setPlaying(key)
    requestAnimationFrame(() => {
      if (audioRef.current) {
        audioRef.current.src = audioUrl(key)
        audioRef.current.play().catch(() => setStatus('The browser could not play this file.'))
      }
    })
  }

  const openEdit = (track: Track) => {
    setEditing(track)
    setForm({
      title: track.meta.title ?? '',
      artist: track.meta.artist ?? '',
      notes: track.meta.notes ?? '',
      releaseId: track.meta.releaseId ?? '',
    })
  }

  const saveMeta = async () => {
    if (!editing) return
    const res = await fetch('/api/tracks', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: editing.key, ...form }),
    })
    if (!res.ok) {
      setStatus('The track details were not saved.')
      return
    }
    setEditing(null)
    setStatus('Track details saved.')
    load()
  }

  const remove = async (key: string) => {
    if (!confirm(`Delete ${key}? The file is removed from the bucket.`)) return
    const res = await fetch(`/api/tracks?key=${encodeURIComponent(key)}`, { method: 'DELETE' })
    if (!res.ok) {
      setStatus('The file was not deleted.')
      return
    }
    setStatus('File deleted.')
    load()
  }

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    setStatus(`Uploading ${files.length} file(s)…`)
    const body = new FormData()
    for (const file of Array.from(files)) body.append('files', file)
    if (folder.trim()) body.append('folder', folder.trim())
    try {
      const res = await fetch('/api/tracks/upload', { method: 'POST', body })
      const data = await res.json()
      if (!res.ok) {
        setStatus(data.error ?? 'Upload failed.')
      } else {
        const failed = data.failed?.length ?? 0
        setStatus(`${data.saved?.length ?? 0} file(s) uploaded.${failed ? ` ${failed} failed.` : ''}`)
        if (fileRef.current) fileRef.current.value = ''
        load()
      }
    } catch {
      setStatus('Upload failed. Check the connection.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-5">
      <Panel
        title="Upload music"
        actions={<span className="text-[11px] text-white/30">mp3, wav, m4a, flac, aac, ogg</span>}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Field label="Folder in the bucket (optional)" hint="Example: tracks or unreleased. Leave empty to put files at the top.">
              <input
                className={inputClass}
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                placeholder="tracks"
              />
            </Field>
          </div>
          <div className="flex gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="audio/*,.mp3,.wav,.m4a,.flac,.aac,.ogg"
              multiple
              className="hidden"
              onChange={(e) => upload(e.target.files)}
            />
            <GoldButton onClick={() => fileRef.current?.click()} disabled={uploading}>
              <span className="flex items-center gap-2">
                <Upload className="h-4 w-4" /> {uploading ? 'Uploading…' : 'Choose files'}
              </span>
            </GoldButton>
          </div>
        </div>
      </Panel>

      <Panel
        title={`Library · ${tracks.length} tracks · ${bytes(totalBytes)}`}
        actions={
          <input
            className="w-48 border border-white/10 bg-white/5 px-3 py-1.5 text-xs outline-none focus:border-[#C9A84C]"
            placeholder="Search tracks…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        }
      >
        {status && (
          <div className="mb-3 flex items-center justify-between gap-3 border border-[#C9A84C]/30 bg-[#C9A84C]/10 px-3 py-2 text-xs text-[#C9A84C]">
            <span>{status}</span>
            <button onClick={() => setStatus('')} aria-label="Close message">
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        {loading ? (
          <p className="text-sm text-white/40">Loading library…</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-white/40">No tracks match.</p>
        ) : (
          <div className="-mx-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-[10px] uppercase tracking-wider text-white/40">
                  <th className="px-4 py-2 font-bold">Track</th>
                  <th className="hidden px-2 py-2 font-bold xl:table-cell">File</th>
                  <th className="hidden px-2 py-2 font-bold sm:table-cell">Size</th>
                  <th className="hidden px-2 py-2 font-bold lg:table-cell">Uploaded</th>
                  <th className="hidden px-2 py-2 font-bold xl:table-cell">Release</th>
                  <th className="sticky right-0 bg-[#111] px-3 py-2 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.key} className="border-b border-white/5 hover:bg-white/[0.03]">
                    <td className="max-w-[260px] px-4 py-2">
                      <p className="truncate font-medium">{trackTitle(t)}</p>
                      <p className="truncate text-[11px] text-white/30">{t.meta.artist || 'P Yungin'}</p>
                    </td>
                    <td className="hidden max-w-[260px] px-2 py-2 xl:table-cell">
                      <p className="truncate text-[11px] text-white/40">{t.key}</p>
                    </td>
                    <td className="hidden whitespace-nowrap px-2 py-2 text-[11px] text-white/50 sm:table-cell">{bytes(t.size)}</td>
                    <td className="hidden whitespace-nowrap px-2 py-2 text-[11px] text-white/50 lg:table-cell">{day(t.uploaded)}</td>
                    <td className="hidden px-2 py-2 xl:table-cell">
                      {t.meta.releaseId ? (
                        <Badge tone="good">
                          {releases.find((r) => r.id === t.meta.releaseId)?.title ?? 'Linked'}
                        </Badge>
                      ) : (
                        <span className="text-[11px] text-white/25">—</span>
                      )}
                    </td>
                    <td className="sticky right-0 bg-[#111] px-3 py-2">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => play(t.key)}
                          className="p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
                          title={playing === t.key ? 'Pause' : 'Play'}
                        >
                          {playing === t.key ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </button>
                        <button
                          onClick={() => navigator.clipboard.writeText(audioUrl(t.key))}
                          className="p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
                          title="Copy link"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEdit(t)}
                          className="p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
                          title="Edit details"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => remove(t.key)}
                          className="p-1.5 text-red-400/70 hover:bg-red-500/10 hover:text-red-400"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <audio ref={audioRef} onEnded={() => setPlaying(null)} className="mt-3 w-full" controls={false} />
      </Panel>

      {editing && (
        <Modal title="Track details" onClose={() => setEditing(null)}>
          <div className="space-y-3">
            <p className="break-all text-[11px] text-white/35">{editing.key}</p>
            <Field label="Title">
              <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Artist">
                <input className={inputClass} value={form.artist} onChange={(e) => setForm({ ...form, artist: e.target.value })} />
              </Field>
              <Field label="Release">
                <select
                  className={inputClass}
                  value={form.releaseId}
                  onChange={(e) => setForm({ ...form, releaseId: e.target.value })}
                >
                  <option value="">Not linked</option>
                  {releases.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Notes">
              <textarea
                className={`${inputClass} h-24 resize-none`}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <GhostButton onClick={() => setEditing(null)}>Cancel</GhostButton>
              <GoldButton onClick={saveMeta}>Save</GoldButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
