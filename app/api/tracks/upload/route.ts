import { NextResponse } from 'next/server'
import { guardAdmin, jsonError } from '@/lib/auth'
import { getMusicBucket } from '@/lib/r2'
import { writeDoc, readDoc, type TrackMeta, listAudioObjects } from '@/lib/store'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

const AUDIO_TYPES: Record<string, string> = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  wav: 'audio/wav',
  flac: 'audio/flac',
  aac: 'audio/aac',
  ogg: 'audio/ogg',
  opus: 'audio/opus',
  aif: 'audio/aiff',
  aiff: 'audio/aiff',
}

function safeName(name: string): string {
  return name
    .replace(/\\/g, '/')
    .split('/')
    .pop()!
    .replace(/[^\w.\- ()]+/g, '_')
    .trim()
}

export async function POST(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked

  const form = await request.formData().catch(() => null)
  if (!form) return jsonError('Send a file as multipart form data')

  const folder = String(form.get('folder') ?? '').trim().replace(/^\/+|\/+$/g, '')
  const files = form.getAll('files').filter((f): f is File => f instanceof File)
  if (files.length === 0) return jsonError('No files in the request')

  const bucket = await getMusicBucket()
  const meta = await readDoc<Record<string, TrackMeta>>('tracks.json', {})
  const saved: string[] = []
  const failed: { name: string; error: string }[] = []

  for (const file of files) {
    const name = safeName(file.name || 'track.mp3')
    const ext = name.split('.').pop()?.toLowerCase() ?? ''
    const type = AUDIO_TYPES[ext]
    if (!type) {
      failed.push({ name, error: 'Not an audio file' })
      continue
    }
    const key = folder ? `${folder}/${name}` : name
    try {
      await bucket.put(key, file.stream(), {
        httpMetadata: { contentType: type },
        customMetadata: { uploadedBy: 'portal' },
      })
      meta[key] = {
        ...meta[key],
        title: meta[key]?.title || name.replace(/\.[^.]+$/, ''),
        artist: meta[key]?.artist || 'P Yungin',
        updatedAt: new Date().toISOString(),
      }
      saved.push(key)
    } catch (error) {
      failed.push({ name, error: error instanceof Error ? error.message : 'Upload failed' })
    }
  }

  await writeDoc('tracks.json', meta)
  const total = (await listAudioObjects()).length
  return NextResponse.json({ saved, failed, libraryCount: total })
}
