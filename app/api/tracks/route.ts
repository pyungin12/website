import { NextResponse } from 'next/server'
import { guardAdmin, jsonError } from '@/lib/auth'
import { listAudioObjects, readDoc, writeDoc, type TrackMeta } from '@/lib/store'

export const dynamic = 'force-dynamic'

const META_DOC = 'tracks.json'

async function metaMap(): Promise<Record<string, TrackMeta>> {
  return readDoc<Record<string, TrackMeta>>(META_DOC, {})
}

export async function GET() {
  const [objects, meta] = await Promise.all([listAudioObjects(), metaMap()])
  const tracks = objects.map((o) => ({ ...o, meta: meta[o.key] ?? {} }))
  const totalBytes = objects.reduce((sum, o) => sum + o.size, 0)
  return NextResponse.json({ tracks, totalBytes })
}

// Save the display name and notes for one track. The file key never changes.
export async function PUT(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const body = (await request.json().catch(() => null)) as
    | { key?: string; title?: string; artist?: string; notes?: string; releaseId?: string }
    | null
  if (!body?.key) return jsonError('Track key is required')

  const meta = await metaMap()
  meta[body.key] = {
    ...meta[body.key],
    title: body.title ?? meta[body.key]?.title ?? '',
    artist: body.artist ?? meta[body.key]?.artist ?? '',
    notes: body.notes ?? meta[body.key]?.notes ?? '',
    releaseId: body.releaseId ?? meta[body.key]?.releaseId ?? '',
    updatedAt: new Date().toISOString(),
  }
  await writeDoc(META_DOC, meta)
  return NextResponse.json({ success: true, meta: meta[body.key] })
}

export async function DELETE(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const key = new URL(request.url).searchParams.get('key')
  if (!key) return jsonError('Track key is required')

  const { getMusicBucket } = await import('@/lib/r2')
  const bucket = await getMusicBucket()
  await bucket.delete(key)

  const meta = await metaMap()
  delete meta[key]
  await writeDoc(META_DOC, meta)
  return NextResponse.json({ success: true, key })
}
