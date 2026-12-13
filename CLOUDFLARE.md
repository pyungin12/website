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

The zone is **active**: GoDaddy now uses these two name servers.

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

`pnpm` must be on the PATH, because the deploy step calls it.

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
- Application: `P Yungin Management`, id `11105767-2005-4f40-b033-74f6b7474f69`
- Domain: `mgmt.pyungin.com` (self-hosted), session 24h
- Login method: One-Time PIN (email code, no password)
- Policy `Admin email`: decision `allow`, email `big38yungin@gmail.com`

To allow more people, add their email to the policy, or add a second `allow` policy.

## Management portal

The portal runs at `https://mgmt.pyungin.com/admin`.
Every page behind Access needs a one-time PIN login.

Tabs:

- Dashboard: track count, storage used, releases, next shows, signups.
- Music Library: all audio in the bucket, search, play, edit title and artist,
  copy the public link, delete, and upload new files from the browser.
- Releases: albums, EPs, mixtapes and singles with cover art, links and track lists.
- Tour & Events: shows with venue, city, ticket link and status.
- Mailing List: subscribers, add or remove, status, CSV export.
- Site Content: bio, social links and site settings.
- Streaming Stats: the numbers copied from each platform dashboard.

Saved data lives in the same R2 bucket, under the `_portal/` prefix:
`tracks.json`, `releases.json`, `events.json`, `subscribers.json`,
`site.json`, `page.json`, `stats.json`. Audio files are never changed by
editing a title, because the edit only writes `tracks.json`.

The public site reads published releases and upcoming events from the same API,
so a change in the portal shows on `pyungin.com` after the next page load.

Write requests are refused on `pyungin.com` and `www.pyungin.com`.
Only the `mgmt.pyungin.com` host can change data, and Access guards that host.
The public site can still read releases and events, and add an email to the
mailing list.

To test the portal locally without Access, run the Worker with the test config.
It has no routes, so the request host is `localhost`:

```bash
npx wrangler dev --config wrangler.test.jsonc --port 3008
```

## Deploy status

- Zone is active. `https://pyungin.com` and `https://www.pyungin.com` answer with 200.
- Worker `pyungin-website` is deployed and has routes for all three host names.
- R2 is enabled and the bucket `music-catalogue` exists. It is empty.
- `https://mgmt.pyungin.com` redirects to the Access login page.
