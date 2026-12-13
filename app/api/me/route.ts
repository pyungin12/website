import { NextResponse } from 'next/server'
import { viewerEmail } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  return NextResponse.json({
    email: viewerEmail(request) ?? null,
    host: new URL(request.url).hostname,
  })
}
