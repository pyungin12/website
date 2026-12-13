'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, Disc3, Mail, Music } from 'lucide-react'
import { Badge, Panel, Stat, bytes, day, trackTitle } from './ui'

interface Track {
  key: string
  size: number
  uploaded: string | null
  meta: { title?: string; artist?: string }
}
interface Release {
  id: string
  title: string
  type: string
  year: number
  status: string
  trackKeys: string[]
  releaseDate: string
}
interface EventRow {
  eventId: string
  title: string
  date: string
  city: string
  state: string
  status: string
}
interface Subscriber {
  subscriberId: string
  email: string
  subscribedAt: string
}

export function DashboardPanel({ onOpen }: { onOpen: (tab: 'music' | 'releases' | 'events' | 'subscribers') => void }) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [totalBytes, setTotalBytes] = useState(0)
  const [releases, setReleases] = useState<Release[]>([])
  const [events, setEvents] = useState<EventRow[]>([])
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      fetch('/api/tracks').then((r) => r.json()),
      fetch('/api/releases').then((r) => r.json()),
      fetch('/api/events').then((r) => r.json()),
      fetch('/api/subscribers').then((r) => r.json()),
    ])
      .then(([t, rel, ev, sub]) => {
        setTracks(t.tracks ?? [])
        setTotalBytes(t.totalBytes ?? 0)
        setReleases(rel.releases ?? [])
        setEvents(Array.isArray(ev) ? ev : [])
        setSubscribers(Array.isArray(sub) ? sub : [])
      })
      .catch(() => setError('Could not load the dashboard data.'))
      .finally(() => setLoading(false))
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const upcoming = events.filter((e) => e.date >= today && e.status !== 'cancelled')
  const newest = [...tracks]
    .sort((a, b) => (b.uploaded || '').localeCompare(a.uploaded || ''))
    .slice(0, 6)

  if (loading) return <p className="text-sm text-white/40">Loading…</p>
  if (error) return <p className="text-sm text-red-400">{error}</p>

  return (
    <div className="space-y-5">
      <div className="grid min-w-0 grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Tracks in library" value={tracks.length} hint={bytes(totalBytes)} />
        <Stat label="Releases" value={releases.length} hint={`${releases.filter((r) => r.status === 'published').length} published`} />
        <Stat label="Upcoming shows" value={upcoming.length} hint={upcoming[0]?.date ?? 'None booked'} />
        <Stat label="Mailing list" value={subscribers.length} hint="Active subscribers" />
      </div>

      <div className="grid min-w-0 gap-5 lg:grid-cols-2">
        <Panel
          title="Newest in the library"
          actions={
            <button onClick={() => onOpen('music')} className="flex items-center gap-1 text-[11px] text-[#C9A84C] hover:underline">
              Open library <ArrowRight className="h-3 w-3" />
            </button>
          }
        >
          {newest.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-white/40">
              <Music className="h-4 w-4" /> No audio yet. Upload tracks in the library.
            </p>
          ) : (
            <ul className="divide-y divide-white/5">
              {newest.map((t) => (
                <li key={t.key} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm">{trackTitle(t)}</p>
                    <p className="truncate text-[11px] text-white/30">{t.key}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-white/40">{bytes(t.size)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Next shows"
          actions={
            <button onClick={() => onOpen('events')} className="flex items-center gap-1 text-[11px] text-[#C9A84C] hover:underline">
              All events <ArrowRight className="h-3 w-3" />
            </button>
          }
        >
          {upcoming.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-white/40">
              <CalendarDays className="h-4 w-4" /> No upcoming events.
            </p>
          ) : (
            <ul className="divide-y divide-white/5">
              {upcoming.slice(0, 5).map((e) => (
                <li key={e.eventId} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm">{e.title}</p>
                    <p className="text-[11px] text-white/30">
                      {[e.city, e.state].filter(Boolean).join(', ') || 'Location not set'}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-white/40">{e.date}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Releases"
          actions={
            <button onClick={() => onOpen('releases')} className="flex items-center gap-1 text-[11px] text-[#C9A84C] hover:underline">
              Manage <ArrowRight className="h-3 w-3" />
            </button>
          }
        >
          {releases.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-white/40">
              <Disc3 className="h-4 w-4" /> No releases yet.
            </p>
          ) : (
            <ul className="divide-y divide-white/5">
              {releases.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm">{r.title}</p>
                    <p className="text-[11px] text-white/30">
                      {r.type} · {r.year} · {r.trackKeys.length} tracks
                    </p>
                  </div>
                  <Badge tone={r.status === 'published' ? 'good' : 'warn'}>{r.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Latest signups"
          actions={
            <button onClick={() => onOpen('subscribers')} className="flex items-center gap-1 text-[11px] text-[#C9A84C] hover:underline">
              Mailing list <ArrowRight className="h-3 w-3" />
            </button>
          }
        >
          {subscribers.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-white/40">
              <Mail className="h-4 w-4" /> No subscribers yet.
            </p>
          ) : (
            <ul className="divide-y divide-white/5">
              {subscribers.slice(0, 5).map((s) => (
                <li key={s.subscriberId} className="flex items-center justify-between gap-3 py-2">
                  <p className="truncate text-sm">{s.email}</p>
                  <span className="shrink-0 text-[11px] text-white/40">{day(s.subscribedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  )
}
