'use client';

export function TourDates() {
  return (
    <section id="tour" className="bg-[#0a0a0a] relative overflow-hidden">
      {/* Section header */}
      <div className="border-t border-b border-white/10 px-8 lg:px-20 py-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-6">
          <div className="w-3 h-3 bg-[#8B0000]" />
          <h2 className="font-horst text-white text-3xl lg:text-4xl tracking-wide">UPCOMING EVENTS</h2>
        </div>
      </div>

      {/* Placeholder message */}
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
    </section>
  );
}