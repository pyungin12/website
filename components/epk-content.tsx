'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { InstagramIcon, TikTokIcon, PlatformLogo, type PlatformKey } from './platform-icons';

const stats = [
  { label: 'Streams', value: '50M+' },
  { label: 'Followers', value: '200K+' },
  { label: 'Projects', value: '14' },
  { label: 'Years Active', value: '7' },
];

const highlights = [
  { title: 'FIRST DAY OUT (2026)', description: 'New single and official music video, released December 6, 2026.' },
  { title: 'KAMREIN (2026)', description: 'Latest studio album featuring 12 tracks of raw, introspective hip-hop.' },
  { title: 'DOY (2022)', description: 'Breakthrough project that established P Yungin as a rising force in the game.' },
  { title: 'Atlantic Records', description: 'Signed to Never Broke Again / Atlantic Records for management and distribution.' },
  { title: 'Touring', description: 'Performed across the US with sold-out shows in major markets.' },
];

const pressQuotes = [
  { quote: "P Yungin delivers raw authenticity mixed with polished production.", source: 'Rolling Stone' },
  { quote: "One of the most exciting voices in underground hip-hop.", source: 'Complex' },
  { quote: "A complete artist with undeniable charisma and talent.", source: 'XXL' },
];

const streamingTiles: { key: PlatformKey; label: string; href: string }[] = [
  { key: 'spotify', label: 'SPOTIFY', href: 'https://open.spotify.com/artist/2kxNIMdmDtVtHDAWluq0eN' },
  { key: 'apple-music', label: 'APPLE MUSIC', href: 'https://music.apple.com/us/artist/p-yungin/1532538175' },
  { key: 'youtube', label: 'YOUTUBE', href: 'https://www.youtube.com/@Pyunginn' },
  { key: 'tidal', label: 'TIDAL', href: 'https://tidal.com/artist/19137880' },
  { key: 'deezer', label: 'DEEZER', href: 'https://www.deezer.com/artist/91495822' },
  { key: 'amazon-music', label: 'AMAZON MUSIC', href: 'https://music.amazon.com/artist/p-yungin' },
  { key: 'soundcloud', label: 'SOUNDCLOUD', href: 'https://soundcloud.com/pyungin' },
];

const discography = [
  { title: 'KAMREIN', year: '2026', type: 'Album', tracks: 12 },
  { title: 'DOWN IN THE DUMPS', year: '2024', type: 'Album', tracks: 14 },
  { title: 'ALONE', year: '2024', type: 'EP', tracks: 6 },
  { title: 'SONS OF KAM', year: '2024', type: 'EP', tracks: 8 },
  { title: 'TRENT MODE', year: '2024', type: 'EP', tracks: 7 },
  { title: 'LIFE AT SEVENTEEN', year: '2023', type: 'Album', tracks: 15 },
  { title: 'KAM', year: '2022', type: 'Album', tracks: 12 },
  { title: 'DOY', year: '2022', type: 'Album', tracks: 10 },
  { title: 'RETALIATION', year: '2021', type: 'Album', tracks: 14 },
  { title: 'LET ME GO HOME ALONE', year: '2021', type: 'Album', tracks: 11 },
];

export function EpkContent() {
  return (
    <main className="bg-[#0a0a0a] text-white min-h-screen">
      {/* Header */}
      <header className="border-b border-white/10 px-6 md:px-12 lg:px-20 py-12 md:py-16 bg-[#080808]">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-2 bg-[#8B0000] animate-pulse" />
            <span className="text-[10px] tracking-[0.4em] text-white/40 font-bold uppercase">Industry Access Only</span>
          </div>
          
          <h1 className="font-horst text-white mb-6" style={{ fontSize: 'clamp(3rem, 10vw, 8rem)' }}>
            P YUNGIN
          </h1>
          
          <p className="text-[#C9A84C] text-xs tracking-[0.4em] font-bold uppercase mb-8">Electronic Press Kit</p>
          
          <p className="text-white/50 text-lg max-w-2xl leading-relaxed">
            A&R • Press • Playlisters • Industry Partners
          </p>
        </div>
      </header>

      {/* Stats Section */}
      <section className="border-b border-white/10">
        <div className="grid grid-cols-2 md:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              viewport={{ once: true }}
              className="p-8 md:p-12 border-r border-b border-white/10 last:border-r-0"
            >
              <p className="font-horst text-[#C9A84C] mb-2" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
                {stat.value}
              </p>
              <p className="text-white/40 text-xs tracking-[0.3em] uppercase font-bold">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bio Section */}
      <section className="px-6 md:px-12 lg:px-20 py-16 md:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
          >
            <span className="tape-label mb-6 inline-block">About</span>
            <h2 className="font-horst text-white mb-8" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
              THE ARTIST
            </h2>
            
            <div className="w-16 h-1 bg-[#8B0000] mb-8" />
            
            <p className="text-white/50 text-base leading-relaxed mb-6">
              P Yungin is a rapper and songwriter hailing from the Northeast, known for his gritty lyricism, 
              introspective storytelling, and raw energy. With 14 projects released since 2019, including 
              11 albums/mixtapes and 3 EPs, he has built a dedicated following through authentic artistry 
              and consistent output.
            </p>
            <p className="text-white/50 text-base leading-relaxed mb-6">
              His latest project, KAMREIN (2026), represents his most refined work to date - a 12-track 
              exploration of growth, hunger, and relentless energy that showcases his evolution as an artist.
            </p>
            <p className="text-white/50 text-base leading-relaxed">
              Currently signed to Never Broke Again / Atlantic Records, P Yungin continues to push boundaries 
              while staying true to his roots.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            viewport={{ once: true }}
            className="relative aspect-square lg:aspect-auto overflow-hidden"
          >
            <Image
              src="/images/py-logo.jpg"
              alt="P Yungin"
              fill
              className="object-cover object-center"
            />
            <div className="absolute inset-0 scan-lines opacity-20" />
          </motion.div>
        </div>
      </section>

      {/* Highlights Section */}
      <section className="px-6 md:px-12 lg:px-20 py-16 md:py-24 border-b border-white/10 bg-[#080808]">
        <div className="max-w-7xl mx-auto">
          <span className="tape-label mb-6 inline-block">Highlights</span>
          <h2 className="font-horst text-white mb-12" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
            KEY MOMENTS
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {highlights.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="bg-[#0d0d0d] border border-white/10 p-8 relative group"
              >
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#8B0000]" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#8B0000]" />
                
                <p className="text-[#C9A84C] text-[10px] tracking-[0.3em] font-bold uppercase mb-4">{item.title}</p>
                <p className="text-white/50 text-sm leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Press Quotes */}
      <section className="px-6 md:px-12 lg:px-20 py-16 md:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto">
          <span className="tape-label mb-6 inline-block">Press</span>
          <h2 className="font-horst text-white mb-12" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
            WHAT THEY SAY
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pressQuotes.map((quote, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="border-l-2 border-[#8B0000] pl-6"
              >
                <p className="text-white/70 text-lg italic leading-relaxed mb-4">"{quote.quote}"</p>
                <p className="text-[#C9A84C] text-xs tracking-[0.2em] font-bold uppercase">— {quote.source}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Discography */}
      <section className="px-6 md:px-12 lg:px-20 py-16 md:py-24 border-b border-white/10 bg-[#080808]">
        <div className="max-w-7xl mx-auto">
          <span className="tape-label mb-6 inline-block">Discography</span>
          <h2 className="font-horst text-white mb-12" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
            RELEASES
          </h2>

          <div className="space-y-0">
            {discography.map((album, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                viewport={{ once: true }}
                className="flex items-center justify-between py-4 border-b border-white/10 hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-6">
                  <span className="text-white/20 text-xs w-8">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="text-white font-bold">{album.title}</p>
                    <p className="text-white/40 text-xs">{album.year} • {album.type}</p>
                  </div>
                </div>
                <span className="text-white/30 text-xs tracking-[0.2em]">{album.tracks} TRACKS</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Connect Section */}
      <section className="px-6 md:px-12 lg:px-20 py-16 md:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto">
          <span className="tape-label mb-6 inline-block">Connect</span>
          <h2 className="font-horst text-white mb-12" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
            STREAMING LINKS
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {streamingTiles.map((p) => (
              <a
                key={p.key}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-[#111] border border-white/10 hover:border-white/30 hover:bg-[#1a1a1a] p-6 flex flex-col items-center gap-3 transition-all"
              >
                <PlatformLogo platform={p.key} className="w-9 h-9" />
                <span className="text-white/60 group-hover:text-white text-xs tracking-[0.15em] font-bold transition-colors">{p.label}</span>
              </a>
            ))}
            <a
              href="https://instagram.com/plaqyungin"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-[#111] border border-white/10 hover:border-white/30 hover:bg-[#1a1a1a] p-6 flex flex-col items-center gap-3 transition-all"
            >
              <InstagramIcon className="w-9 h-9 text-[#E4405F]" />
              <span className="text-white/60 group-hover:text-white text-xs tracking-[0.15em] font-bold transition-colors">INSTAGRAM</span>
            </a>
            <a
              href="https://tiktok.com/@plaqbabyyungin"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-[#111] border border-white/10 hover:border-white/30 hover:bg-[#1a1a1a] p-6 flex flex-col items-center gap-3 transition-all"
            >
              <TikTokIcon className="w-9 h-9 text-[#00F2EA]" />
              <span className="text-white/60 group-hover:text-white text-xs tracking-[0.15em] font-bold transition-colors">TIKTOK</span>
            </a>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="px-6 md:px-12 lg:px-20 py-16 md:py-24 bg-[#080808]">
        <div className="max-w-7xl mx-auto text-center">
          <span className="tape-label mb-6 inline-block">Contact</span>
          <h2 className="font-horst text-white mb-8" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
            GET IN TOUCH
          </h2>
          
          <p className="text-white/50 text-lg mb-8 max-w-xl mx-auto">
            For features, bookings, press inquiries, and collaboration opportunities.
          </p>
          
          <a
            href="mailto:contact@pyungin.com"
            className="inline-block font-horst text-white text-2xl md:text-3xl hover:text-[#C9A84C] transition-colors duration-200"
          >
            contact@pyungin.com
          </a>
          
          <div className="mt-12 pt-12 border-t border-white/10">
            <p className="text-white/30 text-xs tracking-[0.3em] uppercase font-bold">Management</p>
            <p className="text-white/60 text-sm mt-2">Never Broke Again / Atlantic Records</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 md:px-12 lg:px-20 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/20 text-[10px] tracking-[0.2em] uppercase">
            © 2026 P Yungin. All Rights Reserved.
          </p>
          <p className="text-white/20 text-[10px] tracking-[0.2em] uppercase">
            EPK • A&R & Press Access
          </p>
        </div>
      </footer>
    </main>
  );
}