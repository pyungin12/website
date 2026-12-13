import { contentTypeFor, getMusicBucket } from '@/lib/r2'

export const runtime = 'nodejs'

// Streams audio from the R2 bucket `music-catalogue`.
// Audio files stay out of the static assets bundle.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string[] }> }
) {
  const { key } = await params
  const objectKey = key.join('/')
  if (!objectKey) {
    return new Response('Missing object key', { status: 400 })
  }

  const bucket = await getMusicBucket()
  const rangeHeader = request.headers.get('range')
  const range = parseRange(rangeHeader)

  const object = range
    ? await bucket.get(objectKey, { range: { offset: range.offset, length: range.length } })
    : await bucket.get(objectKey)

  if (!object) {
    return new Response('Not found', { status: 404 })
  }

  const headers = new Headers()
  headers.set('content-type', object.httpMetadata?.contentType ?? contentTypeFor(objectKey))
  headers.set('accept-ranges', 'bytes')
  headers.set('cache-control', 'public, max-age=3600')
  headers.set('etag', object.httpEtag)

  if (range) {
    headers.set(
      'content-range',
      `bytes ${range.offset}-${range.offset + range.length - 1}/${object.size}`
    )
  }

  return new Response(object.body, {
    status: range ? 206 : 200,
    headers,
  })
}

function parseRange(header: string | null): { offset: number; length: number } | null {
  if (!header) return null
  const match = /^bytes=(\d+)-(\d+)?$/.exec(header.trim())
  if (!match) return null
  const offset = Number(match[1])
  if (!Number.isFinite(offset)) return null
  const end = match[2] ? Number(match[2]) : undefined
  if (end !== undefined && end >= offset) {
    return { offset, length: end - offset + 1 }
  }
  // Open-ended range: read a large chunk.
  return { offset, length: 1024 * 1024 * 8 }
}
