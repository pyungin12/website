'use client';

import { useEffect, useState } from 'react';

interface EventRow {
  eventId: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  city: string;
  state: string;
  ticketUrl: string;
  status: 'upcoming' | 'sold_out' | 'cancelled' | 'past';
}

export function TourDates() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    fetch('/api/events')
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) return;
        setEvents(
          data.filter(
            (e: EventRow) => e.date >= today && e.status !== 'cancelled' && e.status !== 'past'
          )
        );
      })
      .catch(() => {});
  }, [today]);

  return (
    <section id="tour" className="bg-[#0a0a0a] relative overflow-hidden">
      {/* Section header */}
      <div className="border-t border-b border-white/10 px-8 lg:px-20 py-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-6">
          <div className="w-3 h-3 bg-[#8B0000]" />
          <h2 className="font-horst text-white text-3xl lg:text-4xl tracking-wide">UPCOMING EVENTS</h2>
        </div>
        {events.length > 0 && (
          <span className="text-white/30 text-xs tracking-[0.3em] font-bold uppercase hidden sm:block">
            {events.length} {events.length === 1 ? 'Show' : 'Shows'}
          </span>
        )}
      </div>

      {events.length === 0 ? (
        <div className="px-8 lg:px-20 py-16 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-2 border-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-white/40 text-lg tracking-wider mb-2">No events scheduled</p>
            <p className="text-white/20 text-sm tracking-wider">Check back later for updates</p>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-white/10">
          {events.map((event) => (
            <li
              key={event.eventId}
              className="px-8 lg:px-20 py-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-5">
                <div className="text-center min-w-[64px]">
                  <p className="text-[#C9A84C] text-xl font-black leading-none">
                    {event.date.slice(8, 10)}
                  </p>
                  <p className="text-white/40 text-[10px] font-bold tracking-[0.2em] uppercase mt-1">
                    {new Date(`${event.date}T00:00:00`).toLocaleString('en-US', { month: 'short' })}
                  </p>
                </div>
                <div>
                  <p className="text-white font-bold tracking-wide">{event.title}</p>
                  <p className="text-white/45 text-sm">
                    {[event.venue, event.city, event.state].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 sm:justify-end">
                {event.time && <span className="text-white/40 text-xs tracking-wider">{event.time}</span>}
                {event.status === 'sold_out' ? (
                  <span className="border border-white/20 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white/40">
                    Sold out
                  </span>
                ) : event.ticketUrl ? (
                  <a
                    href={event.ticketUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#C9A84C] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-black hover:bg-[#d8ba60]"
                  >
                    Tickets
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
