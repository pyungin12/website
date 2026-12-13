import { NextResponse } from 'next/server'
import { guardAdmin } from '@/lib/auth'
import { readDoc, writeDoc } from '@/lib/store'

export const dynamic = 'force-dynamic'

export interface PageBlock {
  id: string
  type: string
  name: string
  enabled: boolean
  content: Record<string, unknown>
  style?: Record<string, unknown>
}

export interface PageDoc {
  id: string
  name: string
  slug: string
  blocks: PageBlock[]
}

const fallback: PageDoc = {
  id: 'home',
  name: 'Homepage',
  slug: '/',
  blocks: [
    { id: 'block-1', type: 'hero', name: 'Hero', enabled: true, content: { title: 'P YUNGIN', subtitle: 'Rapper | Songwriter', tagline: 'Plaquemine, Louisiana' }, style: {} },
    { id: 'block-2', type: 'text', name: 'Bio Text', enabled: true, content: { text: 'P Yungin is a rapper, songwriter, and recording artist from Plaquemine, Louisiana.', align: 'left' }, style: {} },
    { id: 'block-3', type: 'stats', name: 'Stats', enabled: true, content: { stats: [{ label: 'Streams', value: '35M+' }, { label: 'Projects', value: '14' }, { label: 'Since', value: '2019' }] }, style: {} },
    { id: 'block-4', type: 'links', name: 'Social Links', enabled: true, content: { instagram: '@plaqyungin', tiktok: '@plaqybabyyungin' }, style: {} },
  ],
}

export async function GET() {
  const page = await readDoc<PageDoc>('page.json', fallback)
  return NextResponse.json({ page })
}

export async function PUT(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Body is required' }, { status: 400 })
  const page = (body.page ?? body) as PageDoc
  await writeDoc('page.json', page)
  return NextResponse.json({ success: true, page })
}
