# Cloudflare setup

The site runs on Cloudflare Workers with the Next.js adapter `@opennextjs/cloudflare`.
It replaces the old AWS plans and scripts.

## Account and zone

- Account ID: `69205dfccb380b2093802c4ba57c3ebb`
- Zone `pyungin.com`: `77e5dfef3fc53e25481ab0392656eda8`
- Plan: Free
- Name servers to put in GoDaddy:
  - `harlee.ns.cloudflare.com`
  - `ram.ns.cloudflare.com`

The zone stays `pending` until GoDaddy uses those two name servers.

## DNS

| Name | Type | Content | Proxy |
| --- | --- | --- | --- |
| `pyungin.com` | AAAA | `100::` | on |
| `www.pyungin.com` | AAAA | `100::` | on |
| `mgmt.pyungin.com` | AAAA | `100::` | on |

`100::` is a placeholder. The Worker routes in `wrangler.jsonc` answer these host names.
Keep the records and keep the proxy on.

## Worker

One Worker, name `pyungin-website`, serves both hosts:

- `pyungin.com` and `www.pyungin.com`: public artist site
- `mgmt.pyungin.com`: management portal (`/admin`, `/admin/editor`)

Build and deploy:

```bash
pnpm install
pnpm cf:build
pnpm cf:deploy
```

`pnpm cf:deploy` needs one of these in the shell:

- `CLOUDFLARE_API_TOKEN` with Workers, R2 and zone permissions, or
- `CLOUDFLARE_API_KEY` plus `CLOUDFLARE_EMAIL` (the global key)

Never commit these values.

## Music storage (R2)

- Bucket: `music-catalogue`
- Binding in `wrangler.jsonc`: `MUSIC_BUCKET`
- The 2.6 GB catalogue stays in the bucket, not in the repo or the static assets.
- Keys map to `https://pyungin.com/api/audio/<key>` (range requests work).

Upload files with:

```bash
pnpm exec wrangler r2 object put music-catalogue/tracks/song.mp3 --file ./song.mp3 --remote
```

## Management portal access

Cloudflare Access protects `mgmt.pyungin.com`.

- Team domain: `pyunginmusic.cloudflareaccess.com`
- Application type: self-hosted, domain `mgmt.pyungin.com`
- Login method: One-Time PIN (email code, no password)
- Allowed emails: the address set in the Access policy

## Steps that need the Cloudflare dashboard

The API refused these two steps. Do them once in the dashboard:

1. R2: open **R2 Object Storage** and press **Enable R2**. Then create the bucket
   `music-catalogue` (free tier is enough). The API returns error 10042 until this is done.
2. Access: the self-hosted application for `mgmt.pyungin.com` is accepted only after the
   zone is **active** (name servers changed). Then create it in **Zero Trust → Access →
   Applications**, add a policy `Allow` with the admin email, and set the login method to
   One-Time PIN.
