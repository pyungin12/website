import { NextResponse } from 'next/server'
import { guardAdmin, jsonError } from '@/lib/auth'
import { readDoc, writeDoc, type Release } from '@/lib/store'

export const dynamic = 'force-dynamic'

const DOC = 'releases.json'

export async function GET() {
  const releases = await readDoc<Release[]>(DOC, [])
  return NextResponse.json({ releases })
}

function clean(body: Partial<Release>, base?: Release): Release {
  const now = new Date().toISOString()
  return {
    id: base?.id ?? body.id ?? crypto.randomUUID(),
    title: (body.title ?? base?.title ?? '').trim(),
    artist: (body.artist ?? base?.artist ?? 'P Yungin').trim(),
    type: body.type ?? base?.type ?? 'single',
    year: Number(body.year ?? base?.year ?? new Date().getFullYear()),
    releaseDate: body.releaseDate ?? base?.releaseDate ?? '',
    cover: body.cover ?? base?.cover ?? '',
    description: body.description ?? base?.description ?? '',
    status: body.status ?? base?.status ?? 'draft',
    links: {
      spotify: body.links?.spotify ?? base?.links.spotify ?? '',
      appleMusic: body.links?.appleMusic ?? base?.links.appleMusic ?? '',
      youtube: body.links?.youtube ?? base?.links.youtube ?? '',
      other: body.links?.other ?? base?.links.other ?? '',
    },
    trackKeys: body.trackKeys ?? base?.trackKeys ?? [],
    createdAt: base?.createdAt ?? now,
    updatedAt: now,
  }
}

export async function POST(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const body = (await request.json().catch(() => null)) as Partial<Release> | null
  if (!body?.title?.trim()) return jsonError('Title is required')
  const releases = await readDoc<Release[]>(DOC, [])
  const release = clean(body)
  releases.unshift(release)
  await writeDoc(DOC, releases)
  return NextResponse.json({ release }, { status: 201 })
}

export async function PUT(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const body = (await request.json().catch(() => null)) as Partial<Release> | null
  if (!body?.id) return jsonError('Release id is required')
  const releases = await readDoc<Release[]>(DOC, [])
  const index = releases.findIndex((r) => r.id === body.id)
  if (index < 0) return jsonError('Release not found', 404)
  releases[index] = clean(body, releases[index])
  await writeDoc(DOC, releases)
  return NextResponse.json({ release: releases[index] })
}

export async function DELETE(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const id = new URL(request.url).searchParams.get('id')
  if (!id) return jsonError('Release id is required')
  const releases = await readDoc<Release[]>(DOC, [])
  const next = releases.filter((r) => r.id !== id)
  await writeDoc(DOC, next)
  return NextResponse.json({ success: true, removed: releases.length - next.length })
}
