// Storage for the management portal.
// Small JSON documents and the music files live in the R2 bucket
// `music-catalogue`, so the portal needs no database.

import { getMusicBucket } from './r2'

const PREFIX = '_portal/'

export async function readDoc<T>(name: string, fallback: T): Promise<T> {
  const bucket = await getMusicBucket()
  const object = await bucket.get(PREFIX + name)
  if (!object) return fallback
  try {
    return (await object.json()) as T
  } catch {
    return fallback
  }
}

export async function writeDoc(name: string, value: unknown): Promise<void> {
  const bucket = await getMusicBucket()
  await bucket.put(PREFIX + name, JSON.stringify(value, null, 2), {
    httpMetadata: { contentType: 'application/json' },
  })
}

const AUDIO_EXT = /\.(mp3|m4a|wav|flac|aac|ogg|oga|opus|aif|aiff)$/i

export interface TrackObject {
  key: string
  size: number
  uploaded: string | null
  etag: string
}

export interface TrackMeta {
  title?: string
  artist?: string
  notes?: string
  releaseId?: string
  updatedAt?: string
}

export async function listAudioObjects(limit = 5000): Promise<TrackObject[]> {
  const bucket = await getMusicBucket()
  const out: TrackObject[] = []
  let cursor: string | undefined
  do {
    const page = await bucket.list({ limit: 1000, cursor })
    for (const item of page.objects) {
      if (item.key.startsWith(PREFIX)) continue
      if (!AUDIO_EXT.test(item.key)) continue
      out.push({
        key: item.key,
        size: item.size,
        uploaded: item.uploaded ? new Date(item.uploaded).toISOString() : null,
        etag: item.etag,
      })
      if (out.length >= limit) return out
    }
    cursor = page.truncated ? page.cursor : undefined
  } while (cursor)
  return out
}

export interface Release {
  id: string
  title: string
  artist: string
  type: 'album' | 'ep' | 'mixtape' | 'single'
  year: number
  releaseDate: string
  cover: string
  description: string
  status: 'published' | 'draft'
  links: {
    spotify: string
    appleMusic: string
    youtube: string
    other: string
  }
  trackKeys: string[]
  createdAt: string
  updatedAt: string
}

export interface EventItem {
  eventId: string
  title: string
  date: string
  time: string
  venue: string
  city: string
  state: string
  ticketUrl: string
  notes: string
  status: 'upcoming' | 'sold_out' | 'cancelled' | 'past'
}

export interface Subscriber {
  subscriberId: string
  email: string
  name: string
  subscribedAt: string
  status: 'active' | 'unsubscribed'
  source: string
}

export interface SiteDoc {
  bio: {
    name: string
    location: string
    since: string
    projects: string
    streams: string
    bio1: string
    bio2: string
    bio3: string
    portrait: string
  }
  connect: {
    instagram: string
    tiktok: string
    twitter: string
    spotify: string
    appleMusic: string
    youtube: string
    email: string
  }
  settings: {
    siteName: string
    tagline: string
    contactEmail: string
    announcement: string
    latestReleaseId: string
  }
}

export const emptySite: SiteDoc = {
  bio: {
    name: 'P YUNGIN',
    location: 'Plaquemine, Louisiana',
    since: '2019',
    projects: '14',
    streams: '35M+',
    bio1: 'P Yungin is a rapper, songwriter, and recording artist from Plaquemine, Louisiana.',
    bio2: 'Since dropping his first project in 2019, P Yungin has built an impressive catalog.',
    bio3: 'Signed to Never Broke Again / Atlantic Records, P Yungin continues to push boundaries.',
    portrait: '/images/portrait-1.jpeg',
  },
  connect: {
    instagram: '@plaqyungin',
    tiktok: '@plaqybabyyungin',
    twitter: '@P_Yungin',
    spotify: '',
    appleMusic: '',
    youtube: '',
    email: 'booking@pyungin.com',
  },
  settings: {
    siteName: 'P YUNGIN',
    tagline: 'Official Website',
    contactEmail: 'booking@pyungin.com',
    announcement: '',
    latestReleaseId: '',
  },
}

export const publicUrl = (key: string) =>
  `https://pyungin.com/api/audio/${key.split('/').map(encodeURIComponent).join('/')}`
