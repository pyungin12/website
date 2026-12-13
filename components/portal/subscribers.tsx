'use client'

import { useEffect, useMemo, useState } from 'react'
import { Download, Plus, Trash2 } from 'lucide-react'
import { Badge, Field, GoldButton, Panel, inputClass } from './ui'

interface Subscriber {
  subscriberId: string
  email: string
  name: string
  subscribedAt: string
  status: 'active' | 'unsubscribed'
  source: string
}

export function SubscribersPanel() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ email: '', name: '' })
  const [adding, setAdding] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/subscribers')
      const data = await res.json()
      setSubscribers(Array.isArray(data) ? data : [])
    } catch {
      setStatus('Could not load the mailing list.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return subscribers
    return subscribers.filter((s) => s.email.includes(q) || s.name.toLowerCase().includes(q))
  }, [subscribers, query])

  const add = async () => {
    if (!form.email.trim()) {
      setStatus('Add an email address.')
      return
    }
    setAdding(true)
    try {
      const res = await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setStatus(data.error ?? 'The email was not added.')
        return
      }
      setForm({ email: '', name: '' })
      setStatus('Email added.')
      load()
    } finally {
      setAdding(false)
    }
  }

  const remove = async (s: Subscriber) => {
    if (!confirm(`Remove ${s.email} from the list?`)) return
    const res = await fetch(`/api/subscribers?id=${encodeURIComponent(s.subscriberId)}`, { method: 'DELETE' })
    if (!res.ok) {
      setStatus('The email was not removed.')
      return
    }
    setStatus('Email removed.')
    load()
  }

  const toggle = async (s: Subscriber) => {
    await fetch('/api/subscribers', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscriberId: s.subscriberId,
        status: s.status === 'active' ? 'unsubscribed' : 'active',
      }),
    })
    load()
  }

  const exportCsv = () => {
    const rows = [['email', 'name', 'subscribed', 'status', 'source']]
    for (const s of subscribers) {
      rows.push([s.email, s.name, s.subscribedAt, s.status, s.source])
    }
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `pyungin-mailing-list-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <Panel title="Add a person">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Field label="Email">
              <input className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" />
            </Field>
          </div>
          <div className="flex-1">
            <Field label="Name (optional)">
              <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
          </div>
          <GoldButton onClick={add} disabled={adding}>
            <span className="flex items-center gap-2">
              <Plus className="h-4 w-4" /> {adding ? 'Adding…' : 'Add'}
            </span>
          </GoldButton>
        </div>
      </Panel>

      <Panel
        title={`Mailing list · ${subscribers.length}`}
        actions={
          <div className="flex items-center gap-2">
            <input
              className="w-44 border border-white/10 bg-white/5 px-3 py-1.5 text-xs outline-none focus:border-[#C9A84C]"
              placeholder="Search…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button onClick={exportCsv} className="flex items-center gap-1 border border-white/15 px-3 py-1.5 text-xs text-white/70 hover:bg-white/5" title="Download CSV">
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
          </div>
        }
      >
        {status && <p className="mb-3 border border-[#C9A84C]/30 bg-[#C9A84C]/10 px-3 py-2 text-xs text-[#C9A84C]">{status}</p>}
        {loading ? (
          <p className="text-sm text-white/40">Loading list…</p>
        ) : visible.length === 0 ? (
          <p className="text-sm text-white/40">No subscribers yet.</p>
        ) : (
          <div className="-mx-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-[10px] uppercase tracking-wider text-white/40">
                  <th className="px-4 py-2 font-bold">Email</th>
                  <th className="px-2 py-2 font-bold">Name</th>
                  <th className="px-2 py-2 font-bold">Joined</th>
                  <th className="px-2 py-2 font-bold">Source</th>
                  <th className="px-2 py-2 font-bold">Status</th>
                  <th className="px-4 py-2 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((s) => (
                  <tr key={s.subscriberId} className="border-b border-white/5 hover:bg-white/[0.03]">
                    <td className="px-4 py-2">{s.email}</td>
                    <td className="px-2 py-2 text-white/50">{s.name || '—'}</td>
                    <td className="whitespace-nowrap px-2 py-2 text-[11px] text-white/40">{s.subscribedAt.slice(0, 10)}</td>
                    <td className="px-2 py-2 text-[11px] text-white/40">{s.source}</td>
                    <td className="px-2 py-2">
                      <button onClick={() => toggle(s)} title="Change status">
                        <Badge tone={s.status === 'active' ? 'good' : 'default'}>{s.status}</Badge>
                      </button>
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button onClick={() => remove(s)} className="p-1.5 text-red-400/70 hover:bg-red-500/10 hover:text-red-400" title="Remove">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  )
}
