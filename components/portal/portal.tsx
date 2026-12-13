'use client'

import { useEffect, useState } from 'react'
import {
  BarChart3,
  CalendarDays,
  Disc3,
  LayoutDashboard,
  LogOut,
  Mail,
  Music,
  PanelLeftClose,
  PanelLeftOpen,
  ExternalLink,
  FileText,
} from 'lucide-react'
import { DashboardPanel } from './dashboard'
import { MusicPanel } from './music'
import { ReleasesPanel } from './releases'
import { EventsPanel } from './events'
import { SubscribersPanel } from './subscribers'
import { ContentPanel } from './content'
import { StatsPanel } from './stats'

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'music', label: 'Music Library', icon: Music },
  { id: 'releases', label: 'Releases', icon: Disc3 },
  { id: 'events', label: 'Tour & Events', icon: CalendarDays },
  { id: 'subscribers', label: 'Mailing List', icon: Mail },
  { id: 'content', label: 'Site Content', icon: FileText },
  { id: 'stats', label: 'Streaming Stats', icon: BarChart3 },
] as const

type TabId = (typeof TABS)[number]['id']

export function Portal() {
  const [tab, setTab] = useState<TabId>('dashboard')
  const [open, setOpen] = useState(true)
  const [email, setEmail] = useState<string | null>(null)
  const [host, setHost] = useState('')

  useEffect(() => {
    fetch('/api/me')
      .then((r) => r.json())
      .then((d) => {
        setEmail(d.email ?? null)
        setHost(d.host ?? '')
      })
      .catch(() => {})
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a] text-white">
      <aside
        className={`flex h-full shrink-0 flex-col border-r border-white/10 bg-[#0d0d0d] transition-all ${
          open ? 'w-16 md:w-60' : 'w-16'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-white/10 px-3">
          {open && <span className="hidden text-sm font-black tracking-[0.2em] text-[#C9A84C] md:inline">PY MGMT</span>}
          <button
            onClick={() => setOpen(!open)}
            className="p-2 text-white/50 hover:bg-white/10 hover:text-white"
            aria-label="Toggle menu"
          >
            {open ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto py-3">
          {TABS.map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                  active
                    ? 'border-r-2 border-[#C9A84C] bg-[#C9A84C]/15 text-[#C9A84C]'
                    : 'text-white/55 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {open && <span className="hidden text-sm font-medium md:inline">{item.label}</span>}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-white/10 p-3 text-[11px] text-white/35">
          {open ? (
            <>
              <p className="hidden truncate text-white/60 md:block">{email || 'Signed in'}</p>
              <a
                href="https://pyunginmusic.cloudflareaccess.com/cdn-cgi/access/logout"
                className="mt-2 flex items-center justify-center gap-2 text-white/40 hover:text-white md:justify-start"
              >
                <LogOut className="h-3 w-3" /> Sign out
              </a>
            </>
          ) : (
            <LogOut className="mx-auto h-4 w-4" />
          )}
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-[#0d0d0d] px-5">
          <h1 className="min-w-0 truncate text-sm font-bold uppercase tracking-[0.18em]">
            {TABS.find((t) => t.id === tab)?.label}
          </h1>
          <div className="flex items-center gap-3 text-xs text-white/40">
            <span className="hidden sm:inline">{host}</span>
            <a href="https://pyungin.com" target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white">
              <ExternalLink className="h-3 w-3" /> Live site
            </a>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-5">
          {tab === 'dashboard' && <DashboardPanel onOpen={setTab} />}
          {tab === 'music' && <MusicPanel />}
          {tab === 'releases' && <ReleasesPanel />}
          {tab === 'events' && <EventsPanel />}
          {tab === 'subscribers' && <SubscribersPanel />}
          {tab === 'content' && <ContentPanel />}
          {tab === 'stats' && <StatsPanel />}
        </div>
      </main>
    </div>
  )
}
