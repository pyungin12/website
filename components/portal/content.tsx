'use client'

import { useEffect, useState } from 'react'
import { Field, GoldButton, Panel, inputClass } from './ui'

interface Site {
  bio: Record<string, string>
  connect: Record<string, string>
  settings: Record<string, string>
}

export function ContentPanel() {
  const [site, setSite] = useState<Site | null>(null)
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/site')
      .then((r) => r.json())
      .then((d) => setSite(d))
      .catch(() => setStatus('Could not load the site content.'))
  }, [])

  if (!site) return <p className="text-sm text-white/40">Loading content…</p>

  const setBio = (key: string, value: string) => setSite({ ...site, bio: { ...site.bio, [key]: value } })
  const setConnect = (key: string, value: string) =>
    setSite({ ...site, connect: { ...site.connect, [key]: value } })
  const setSettings = (key: string, value: string) =>
    setSite({ ...site, settings: { ...site.settings, [key]: value } })

  const save = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/site', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(site),
      })
      setStatus(res.ok ? 'Saved. The live site reads this on the next load.' : 'The content was not saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      {status && <p className="border border-[#C9A84C]/30 bg-[#C9A84C]/10 px-3 py-2 text-xs text-[#C9A84C]">{status}</p>}

      <Panel title="Artist bio">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Artist name">
            <input className={inputClass} value={site.bio.name} onChange={(e) => setBio('name', e.target.value)} />
          </Field>
          <Field label="Location">
            <input className={inputClass} value={site.bio.location} onChange={(e) => setBio('location', e.target.value)} />
          </Field>
          <Field label="Active since">
            <input className={inputClass} value={site.bio.since} onChange={(e) => setBio('since', e.target.value)} />
          </Field>
          <Field label="Projects">
            <input className={inputClass} value={site.bio.projects} onChange={(e) => setBio('projects', e.target.value)} />
          </Field>
          <Field label="Total streams">
            <input className={inputClass} value={site.bio.streams} onChange={(e) => setBio('streams', e.target.value)} />
          </Field>
          <Field label="Portrait image URL">
            <input className={inputClass} value={site.bio.portrait} onChange={(e) => setBio('portrait', e.target.value)} />
          </Field>
        </div>
        <div className="mt-3 grid gap-3">
          {(['bio1', 'bio2', 'bio3'] as const).map((key, i) => (
            <Field key={key} label={`Bio paragraph ${i + 1}`}>
              <textarea className={`${inputClass} h-20 resize-none`} value={site.bio[key]} onChange={(e) => setBio(key, e.target.value)} />
            </Field>
          ))}
        </div>
      </Panel>

      <Panel title="Social links">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.keys(site.connect).map((key) => (
            <Field key={key} label={key}>
              <input className={inputClass} value={site.connect[key]} onChange={(e) => setConnect(key, e.target.value)} />
            </Field>
          ))}
        </div>
      </Panel>

      <Panel title="Site settings">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Site name">
            <input className={inputClass} value={site.settings.siteName} onChange={(e) => setSettings('siteName', e.target.value)} />
          </Field>
          <Field label="Tagline">
            <input className={inputClass} value={site.settings.tagline} onChange={(e) => setSettings('tagline', e.target.value)} />
          </Field>
          <Field label="Contact email">
            <input className={inputClass} value={site.settings.contactEmail} onChange={(e) => setSettings('contactEmail', e.target.value)} />
          </Field>
          <Field label="Announcement bar" hint="Shows above the site header when not empty.">
            <input className={inputClass} value={site.settings.announcement} onChange={(e) => setSettings('announcement', e.target.value)} />
          </Field>
        </div>
      </Panel>

      <div className="flex justify-end">
        <GoldButton onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save all content'}
        </GoldButton>
      </div>
    </div>
  )
}
