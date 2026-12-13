'use client'

import { useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge, Field, GhostButton, GoldButton, Modal, Panel, inputClass } from './ui'

interface EventRow {
  eventId: string
  title: string
  date: string
  time: string
  venue: string
  city: string
  state: string
  ticketUrl: string
  notes: string
  status: 'upcoming' | 'sold_out' | 'cancelled' | 'past'
}

const blank = (): EventRow => ({
  eventId: '',
  title: '',
  date: new Date().toISOString().slice(0, 10),
  time: '',
  venue: '',
  city: '',
  state: '',
  ticketUrl: '',
  notes: '',
  status: 'upcoming',
})

const tone = (status: EventRow['status']) =>
  status === 'upcoming' ? 'good' : status === 'sold_out' ? 'warn' : status === 'cancelled' ? 'bad' : 'default'

export function EventsPanel() {
  const [events, setEvents] = useState<EventRow[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [draft, setDraft] = useState<EventRow | null>(null)
  const [showPast, setShowPast] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/events')
      const data = await res.json()
      setEvents(Array.isArray(data) ? data : [])
    } catch {
      setStatus('Could not load events.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const visible = useMemo(
    () => (showPast ? events.filter((e) => e.date < today) : events.filter((e) => e.date >= today)),
    [events, showPast, today]
  )

  const save = async () => {
    if (!draft) return
    if (!draft.title.trim() || !draft.date) {
      setStatus('Title and date are required.')
      return
    }
    const editing = Boolean(draft.eventId)
    const res = await fetch('/api/events', {
      method: editing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    })
    if (!res.ok) {
      setStatus('The event was not saved.')
      return
    }
    setDraft(null)
    setStatus(editing ? 'Event updated.' : 'Event added.')
    load()
  }

  const remove = async (event: EventRow) => {
    if (!confirm(`Delete ${event.title}?`)) return
    const res = await fetch(`/api/events?id=${encodeURIComponent(event.eventId)}`, { method: 'DELETE' })
    if (!res.ok) {
      setStatus('The event was not deleted.')
      return
    }
    setStatus('Event deleted.')
    load()
  }

  return (
    <div className="space-y-5">
      <Panel
        title={`${showPast ? 'Past' : 'Upcoming'} events · ${visible.length}`}
        actions={
          <div className="flex items-center gap-2">
            <GhostButton onClick={() => setShowPast(!showPast)}>{showPast ? 'Show upcoming' : 'Show past'}</GhostButton>
            <GoldButton onClick={() => setDraft(blank())}>
              <span className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> Add show
              </span>
            </GoldButton>
          </div>
        }
      >
        {status && <p className="mb-3 border border-[#C9A84C]/30 bg-[#C9A84C]/10 px-3 py-2 text-xs text-[#C9A84C]">{status}</p>}
        {loading ? (
          <p className="text-sm text-white/40">Loading events…</p>
        ) : visible.length === 0 ? (
          <p className="text-sm text-white/40">{showPast ? 'No past events.' : 'No upcoming shows yet.'}</p>
        ) : (
          <div className="-mx-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-[10px] uppercase tracking-wider text-white/40">
                  <th className="px-4 py-2 font-bold">Date</th>
                  <th className="px-2 py-2 font-bold">Show</th>
                  <th className="px-2 py-2 font-bold">Venue</th>
                  <th className="px-2 py-2 font-bold">City</th>
                  <th className="px-2 py-2 font-bold">Status</th>
                  <th className="px-4 py-2 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((e) => (
                  <tr key={e.eventId} className="border-b border-white/5 hover:bg-white/[0.03]">
                    <td className="whitespace-nowrap px-4 py-2 text-[12px] text-white/70">
                      {e.date}
                      {e.time && <span className="ml-1 text-white/30">{e.time}</span>}
                    </td>
                    <td className="px-2 py-2">
                      <p className="font-medium">{e.title}</p>
                      {e.ticketUrl && (
                        <a href={e.ticketUrl} target="_blank" rel="noreferrer" className="text-[11px] text-[#C9A84C] hover:underline">
                          Tickets
                        </a>
                      )}
                    </td>
                    <td className="px-2 py-2 text-[12px] text-white/50">{e.venue || '—'}</td>
                    <td className="px-2 py-2 text-[12px] text-white/50">
                      {[e.city, e.state].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="px-2 py-2">
                      <Badge tone={tone(e.status)}>{e.status.replace('_', ' ')}</Badge>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setDraft({ ...e })} className="p-1.5 text-white/60 hover:bg-white/10 hover:text-white" title="Edit">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => remove(e)} className="p-1.5 text-red-400/70 hover:bg-red-500/10 hover:text-red-400" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {draft && (
        <Modal title={draft.eventId ? 'Edit show' : 'Add show'} onClose={() => setDraft(null)}>
          <div className="space-y-3">
            <Field label="Show title">
              <input className={inputClass} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Date">
                <input type="date" className={inputClass} value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
              </Field>
              <Field label="Time">
                <input className={inputClass} value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} placeholder="8:00 PM" />
              </Field>
              <Field label="Venue">
                <input className={inputClass} value={draft.venue} onChange={(e) => setDraft({ ...draft, venue: e.target.value })} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="City">
                  <input className={inputClass} value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} />
                </Field>
                <Field label="State">
                  <input className={inputClass} value={draft.state} onChange={(e) => setDraft({ ...draft, state: e.target.value })} placeholder="LA" />
                </Field>
              </div>
              <Field label="Ticket URL">
                <input className={inputClass} value={draft.ticketUrl} onChange={(e) => setDraft({ ...draft, ticketUrl: e.target.value })} />
              </Field>
              <Field label="Status">
                <select
                  className={inputClass}
                  value={draft.status}
                  onChange={(e) => setDraft({ ...draft, status: e.target.value as EventRow['status'] })}
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="sold_out">Sold out</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="past">Past</option>
                </select>
              </Field>
            </div>
            <Field label="Notes">
              <textarea className={`${inputClass} h-20 resize-none`} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </Field>
            <div className="flex justify-end gap-2 pt-1">
              <GhostButton onClick={() => setDraft(null)}>Cancel</GhostButton>
              <GoldButton onClick={save}>{draft.eventId ? 'Save changes' : 'Add show'}</GoldButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
