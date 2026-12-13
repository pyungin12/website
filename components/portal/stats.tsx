'use client'

import { useEffect, useState } from 'react'
import { Field, GoldButton, Panel, Stat } from './ui'
import { inputClass } from './ui'

interface Stats {
  spotify: { monthlyListeners: number; followers: number; streams: number }
  appleMusic: { listeners: number; plays: number }
  youtube: { subscribers: number; views: number }
  soundcloud: { followers: number; plays: number }
  totalStreams?: number
  totalFollowers?: number
  totalMonthlyListeners?: number
  updatedAt: string
}

export function StatsPanel() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/streaming-stats')
      .then((r) => r.json())
      .then((d) =>
        setStats({
          spotify: { monthlyListeners: d.spotify?.monthlyListeners ?? 0, followers: d.spotify?.followers ?? 0, streams: d.spotify?.streams ?? 0 },
          appleMusic: { listeners: d.appleMusic?.listeners ?? 0, plays: d.appleMusic?.plays ?? 0 },
          youtube: { subscribers: d.youtube?.subscribers ?? 0, views: d.youtube?.views ?? 0 },
          soundcloud: { followers: d.soundcloud?.followers ?? 0, plays: d.soundcloud?.plays ?? 0 },
          totalStreams: d.totalStreams ?? 0,
          totalFollowers: d.totalFollowers ?? 0,
          totalMonthlyListeners: d.totalMonthlyListeners ?? 0,
          updatedAt: d.updatedAt ?? '',
        })
      )
      .catch(() => setStatus('Could not load the stats.'))
  }, [])

  if (!stats)
    return <p className="text-sm text-white/40">Loading stats…</p>

  const num = (group: 'spotify' | 'appleMusic' | 'youtube' | 'soundcloud', key: string, value: number) =>
    setStats({ ...stats, [group]: { ...(stats[group] as Record<string, unknown>), [key]: Number(value) } } as Stats)

  const save = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/streaming-stats', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stats),
      })
      setStatus(res.ok ? 'Stats saved.' : 'The stats were not saved.')
    } finally {
      setSaving(false)
    }
  }

  const total = stats.spotify.streams + stats.appleMusic.plays + stats.youtube.views + stats.soundcloud.plays

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total streams" value={total.toLocaleString()} hint="All platforms" />
        <Stat label="Monthly listeners" value={stats.spotify.monthlyListeners.toLocaleString()} hint="Spotify" />
        <Stat label="Followers" value={(stats.spotify.followers + stats.youtube.subscribers + stats.soundcloud.followers).toLocaleString()} />
        <Stat label="Last update" value={stats.updatedAt ? stats.updatedAt.slice(0, 10) : '—'} />
      </div>

      {status && <p className="border border-[#C9A84C]/30 bg-[#C9A84C]/10 px-3 py-2 text-xs text-[#C9A84C]">{status}</p>}

      <Panel title="Copy the numbers from your artist dashboards">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C9A84C]">Spotify</p>
            <div className="grid grid-cols-3 gap-2">
              <Field label="Monthly listeners">
                <input type="number" className={inputClass} value={stats.spotify.monthlyListeners} onChange={(e) => num('spotify', 'monthlyListeners', Number(e.target.value))} />
              </Field>
              <Field label="Followers">
                <input type="number" className={inputClass} value={stats.spotify.followers} onChange={(e) => num('spotify', 'followers', Number(e.target.value))} />
              </Field>
              <Field label="Streams">
                <input type="number" className={inputClass} value={stats.spotify.streams} onChange={(e) => num('spotify', 'streams', Number(e.target.value))} />
              </Field>
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C9A84C]">Apple Music</p>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Listeners">
                <input type="number" className={inputClass} value={stats.appleMusic.listeners} onChange={(e) => num('appleMusic', 'listeners', Number(e.target.value))} />
              </Field>
              <Field label="Plays">
                <input type="number" className={inputClass} value={stats.appleMusic.plays} onChange={(e) => num('appleMusic', 'plays', Number(e.target.value))} />
              </Field>
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C9A84C]">YouTube</p>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Subscribers">
                <input type="number" className={inputClass} value={stats.youtube.subscribers} onChange={(e) => num('youtube', 'subscribers', Number(e.target.value))} />
              </Field>
              <Field label="Views">
                <input type="number" className={inputClass} value={stats.youtube.views} onChange={(e) => num('youtube', 'views', Number(e.target.value))} />
              </Field>
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C9A84C]">SoundCloud</p>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Followers">
                <input type="number" className={inputClass} value={stats.soundcloud.followers} onChange={(e) => num('soundcloud', 'followers', Number(e.target.value))} />
              </Field>
              <Field label="Plays">
                <input type="number" className={inputClass} value={stats.soundcloud.plays} onChange={(e) => num('soundcloud', 'plays', Number(e.target.value))} />
              </Field>
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <GoldButton onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save stats'}
          </GoldButton>
        </div>
      </Panel>
    </div>
  )
}
