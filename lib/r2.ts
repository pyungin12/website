// Cloudflare R2 storage for the music catalogue.
// The bucket is `music-catalogue` and is bound to the Worker as MUSIC_BUCKET.

import { getCloudflareContext } from '@opennextjs/cloudflare'

export const MUSIC_BUCKET_NAME = 'music-catalogue'

export async function getMusicBucket() {
  const { env } = await getCloudflareContext({ async: true })
  const bucket = (env as { MUSIC_BUCKET?: R2Bucket }).MUSIC_BUCKET
  if (!bucket) {
    throw new Error('MUSIC_BUCKET binding is missing. Check wrangler.jsonc.')
  }
  return bucket
}

export function contentTypeFor(key: string): string {
  const ext = key.split('.').pop()?.toLowerCase() ?? ''
  const types: Record<string, string> = {
    mp3: 'audio/mpeg',
    m4a: 'audio/mp4',
    wav: 'audio/wav',
    flac: 'audio/flac',
    ogg: 'audio/ogg',
    aac: 'audio/aac',
  }
  return types[ext] ?? 'application/octet-stream'
}
