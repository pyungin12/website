// The management portal sits behind Cloudflare Access, which adds this header
// after the one-time PIN login. The public host must never write to the API.

export function viewerEmail(request: Request): string | null {
  return request.headers.get('cf-access-authenticated-user-email')
}

export function isPublicHost(request: Request): boolean {
  const host = new URL(request.url).hostname
  return host === 'pyungin.com' || host === 'www.pyungin.com'
}

/** Returns a 403 response when the caller may not change data. */
export function guardAdmin(request: Request): Response | null {
  if (!isPublicHost(request)) return null
  return Response.json({ error: 'Admin access only' }, { status: 403 })
}

export function jsonError(message: string, status = 400): Response {
  return Response.json({ error: message }, { status })
}
