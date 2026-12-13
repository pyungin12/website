import { NextResponse } from 'next/server'
import { guardAdmin } from '@/lib/auth'
import { emptySite, readDoc, writeDoc, type SiteDoc } from '@/lib/store'

export const dynamic = 'force-dynamic'

const DOC = 'site.json'

async function load(): Promise<SiteDoc> {
  const saved = await readDoc<Partial<SiteDoc>>(DOC, {})
  return {
    bio: { ...emptySite.bio, ...(saved.bio ?? {}) },
    connect: { ...emptySite.connect, ...(saved.connect ?? {}) },
    settings: { ...emptySite.settings, ...(saved.settings ?? {}) },
  }
}

export async function GET() {
  return NextResponse.json(await load())
}

export async function PUT(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const body = (await request.json().catch(() => null)) as Partial<SiteDoc> | null
  if (!body) return NextResponse.json({ error: 'Body is required' }, { status: 400 })
  const current = await load()
  const next: SiteDoc = {
    bio: { ...current.bio, ...(body.bio ?? {}) },
    connect: { ...current.connect, ...(body.connect ?? {}) },
    settings: { ...current.settings, ...(body.settings ?? {}) },
  }
  await writeDoc(DOC, next)
  return NextResponse.json({ success: true, site: next })
}
