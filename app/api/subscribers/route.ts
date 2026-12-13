import { NextResponse } from 'next/server'
import { guardAdmin, jsonError, isPublicHost } from '@/lib/auth'
import { readDoc, writeDoc, type Subscriber } from '@/lib/store'

export const dynamic = 'force-dynamic'

const DOC = 'subscribers.json'

export async function GET(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const subscribers = await readDoc<Subscriber[]>(DOC, [])
  const sorted = [...subscribers].sort((a, b) => b.subscribedAt.localeCompare(a.subscribedAt))
  return NextResponse.json(sorted)
}

// Public signup from the website, and adding a person from the portal.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { email?: string; name?: string; source?: string }
    | null
  const email = (body?.email ?? '').trim().toLowerCase()
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return jsonError('A valid email is required')
  }
  const source = isPublicHost(request) ? (body?.source ?? 'website') : 'portal'
  const subscribers = await readDoc<Subscriber[]>(DOC, [])
  if (subscribers.some((s) => s.email === email)) {
    return jsonError('Email already subscribed', 409)
  }
  const subscriber: Subscriber = {
    subscriberId: crypto.randomUUID(),
    email,
    name: (body?.name ?? '').trim(),
    subscribedAt: new Date().toISOString(),
    status: 'active',
    source,
  }
  subscribers.push(subscriber)
  await writeDoc(DOC, subscribers)
  return NextResponse.json(subscriber, { status: 201 })
}

export async function PUT(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const body = (await request.json().catch(() => null)) as
    | { subscriberId?: string; status?: Subscriber['status']; name?: string }
    | null
  if (!body?.subscriberId) return jsonError('Subscriber id is required')
  const subscribers = await readDoc<Subscriber[]>(DOC, [])
  const index = subscribers.findIndex((s) => s.subscriberId === body.subscriberId)
  if (index < 0) return jsonError('Subscriber not found', 404)
  subscribers[index] = {
    ...subscribers[index],
    status: body.status ?? subscribers[index].status,
    name: body.name ?? subscribers[index].name,
  }
  await writeDoc(DOC, subscribers)
  return NextResponse.json(subscribers[index])
}

export async function DELETE(request: Request) {
  const blocked = guardAdmin(request)
  if (blocked) return blocked
  const id = new URL(request.url).searchParams.get('id')
  if (!id) return jsonError('Subscriber id is required')
  const subscribers = await readDoc<Subscriber[]>(DOC, [])
  await writeDoc(DOC, subscribers.filter((s) => s.subscriberId !== id))
  return NextResponse.json({ success: true })
}
