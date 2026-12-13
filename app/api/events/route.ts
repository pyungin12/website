import { NextResponse } from 'next/server'
import { guardAdmin, jsonError } from '@/lib/auth'
import { readDoc, writeDoc, type EventItem } from '@/lib/store'

export const dynamic = 'force-dynamic'

const DOC = 'events.json'

export async function GET() {
  const events = await readDoc<EventItem[]>(DOC, [])
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date))
  return NextResponse.json(sorted)
}

function clean(body: Partial<EventItem>, base?: EventItem): EventItem {
  return {
    eventId: base?.eventId ?? crypto.randomUUID(),
    title: (body.title ?? base?.title ?? '').trim(),
    date: body.date ?? base?.date ?? '',
    time: body.time ?? base?.time ?? '',
    venue: body.venue ?? base?.venue ?? '',
    city: body.city ?? base?.city ?? '',
    state: body.state ?? base?.state ?? '',
    ticketUrl: body.ticketUrl ?? base?.ticketUrl ?? '',
    notes: body.notes ?? base?.notes ?? '',
    status: body.status ?? base?.status ?? 'upcoming',
  }
}

export async function POST(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const body = (await request.json().catch(() => null)) as Partial<EventItem> | null
  if (!body?.title?.trim() || !body.date) return jsonError('Title and date are required')
  const events = await readDoc<EventItem[]>(DOC, [])
  const event = clean(body)
  events.push(event)
  await writeDoc(DOC, events)
  return NextResponse.json(event, { status: 201 })
}

export async function PUT(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const body = (await request.json().catch(() => null)) as Partial<EventItem> | null
  if (!body?.eventId) return jsonError('Event id is required')
  const events = await readDoc<EventItem[]>(DOC, [])
  const index = events.findIndex((e) => e.eventId === body.eventId)
  if (index < 0) return jsonError('Event not found', 404)
  events[index] = clean(body, events[index])
  await writeDoc(DOC, events)
  return NextResponse.json(events[index])
}

export async function DELETE(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const id = new URL(request.url).searchParams.get('id')
  if (!id) return jsonError('Event id is required')
  const events = await readDoc<EventItem[]>(DOC, [])
  await writeDoc(DOC, events.filter((e) => e.eventId !== id))
  return NextResponse.json({ success: true })
}
