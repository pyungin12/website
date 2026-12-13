import { NextResponse } from 'next/server'
import { guardAdmin } from '@/lib/auth'
import { emptySite, readDoc, writeDoc, type SiteDoc } from '@/lib/store'

export const dynamic = 'force-dynamic'

export async function GET() {
  const saved = await readDoc<Partial<SiteDoc>>('site.json', {})
  return NextResponse.json({ ...emptySite.connect, ...(saved.connect ?? {}) })
}

export async function PUT(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Body is required' }, { status: 400 })
  const saved = await readDoc<Partial<SiteDoc>>('site.json', {})
  const connect = { ...emptySite.connect, ...(saved.connect ?? {}), ...body }
  await writeDoc('site.json', {
    ...saved,
    bio: { ...emptySite.bio, ...(saved.bio ?? {}) },
    connect,
    settings: { ...emptySite.settings, ...(saved.settings ?? {}) },
  })
  return NextResponse.json({ success: true, connect })
}
