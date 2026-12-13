import { NextResponse } from 'next/server'
import { guardAdmin } from '@/lib/auth'
import { readDoc, writeDoc } from '@/lib/store'

export const dynamic = 'force-dynamic'

export interface StreamStats {
  spotify: { monthlyListeners: number; followers: number; streams: number }
  appleMusic: { listeners: number; plays: number }
  youtube: { subscribers: number; views: number }
  soundcloud: { followers: number; plays: number }
  updatedAt: string
}

const empty: StreamStats = {
  spotify: { monthlyListeners: 0, followers: 0, streams: 0 },
  appleMusic: { listeners: 0, plays: 0 },
  youtube: { subscribers: 0, views: 0 },
  soundcloud: { followers: 0, plays: 0 },
  updatedAt: '',
}

export async function GET() {
  const saved = await readDoc<Partial<StreamStats>>('stats.json', {})
  const stats: StreamStats = {
    spotify: { ...empty.spotify, ...(saved.spotify ?? {}) },
    appleMusic: { ...empty.appleMusic, ...(saved.appleMusic ?? {}) },
    youtube: { ...empty.youtube, ...(saved.youtube ?? {}) },
    soundcloud: { ...empty.soundcloud, ...(saved.soundcloud ?? {}) },
    updatedAt: saved.updatedAt ?? '',
  }
  const totalStreams =
    stats.spotify.streams + stats.appleMusic.plays + stats.youtube.views + stats.soundcloud.plays
  const totalFollowers =
    stats.spotify.followers + stats.youtube.subscribers + stats.soundcloud.followers
  return NextResponse.json(
    {
      ...stats,
      totalStreams,
      totalFollowers,
      totalMonthlyListeners: stats.spotify.monthlyListeners + stats.appleMusic.listeners,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}

export async function PUT(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const body = (await request.json().catch(() => null)) as Partial<StreamStats> | null
  if (!body) return NextResponse.json({ error: 'Body is required' }, { status: 400 })
  const saved = await readDoc<Partial<StreamStats>>('stats.json', {})
  const stats: StreamStats = {
    spotify: { ...empty.spotify, ...(saved.spotify ?? {}), ...(body.spotify ?? {}) },
    appleMusic: { ...empty.appleMusic, ...(saved.appleMusic ?? {}), ...(body.appleMusic ?? {}) },
    youtube: { ...empty.youtube, ...(saved.youtube ?? {}), ...(body.youtube ?? {}) },
    soundcloud: { ...empty.soundcloud, ...(saved.soundcloud ?? {}), ...(body.soundcloud ?? {}) },
    updatedAt: new Date().toISOString(),
  }
  await writeDoc('stats.json', stats)
  return NextResponse.json({ success: true, updatedAt: stats.updatedAt })
}
