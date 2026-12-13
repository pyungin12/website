'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { PlatformLogo, type PlatformKey } from './platform-icons';

const platforms: { key: PlatformKey; label: string; href: string }[] = [
  { key: 'spotify', label: 'SPOTIFY', href: 'https://open.spotify.com/artist/2kxNIMdmDtVtHDAWluq0eN' },
  { key: 'apple-music', label: 'APPLE MUSIC', href: 'https://music.apple.com/us/artist/p-yungin/1532538175' },
  { key: 'youtube', label: 'YOUTUBE', href: 'https://www.youtube.com/watch?v=kshW4yIlOLM' },
  { key: 'tidal', label: 'TIDAL', href: 'https://tidal.com/artist/19137880' },
  { key: 'deezer', label: 'DEEZER', href: 'https://www.deezer.com/artist/91495822' },
  { key: 'amazon-music', label: 'AMAZON MUSIC', href: 'https://music.amazon.com/artist/p-yungin' },
  { key: 'soundcloud', label: 'SOUNDCLOUD', href: 'https://soundcloud.com/pyungin' },
];

export function LatestRelease() {
  return (
    <section id="music" className="bg-[#0a0a0a] relative">
      {/* Red accent line */}
      <div className="absolute top-0 right-0 w-1 h-full bg-[#8B0000] hidden lg:block" />
      
      {/* Section header */}
      <div className="border-t border-b border-white/10 px-6 md:px-8 lg:px-20 py-4 flex items-center gap-4 md:gap-6">
        <div className="w-3 h-3 bg-[#C9A84C]" />
        <span className="text-[10px] tracking-[0.4em] text-white/50 font-bold uppercase">New Music</span>
      </div>

      {/* Music Video Embed */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="relative w-full aspect-video bg-black overflow-hidden"
      >
        <iframe
          src="https://www.youtube.com/embed/kshW4yIlOLM?rel=0&modestbranding=1"
          title="P Yungin - First Day Out (Official Music Video)"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
        {/* Scan lines overlay */}
        <div className="absolute inset-0 scan-lines opacity-10 pointer-events-none" />
      </motion.div>

      {/* Video Info Bar */}
      <div className="border-b border-white/10 px-6 md:px-8 lg:px-20 py-4 flex items-center justify-between bg-[#080808]">
        <div className="flex items-center gap-4">
          <div className="w-2 h-2 bg-[#FF0000] animate-pulse" />
          <span className="text-white/60 text-xs tracking-[0.2em] font-bold uppercase">Official Music Video</span>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-[#C9A84C] text-[10px] tracking-[0.2em] font-bold uppercase">Single (2026)</span>
          <span className="text-white/30 text-[10px] tracking-[0.15em]">P YUNGIN</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Video still */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="relative aspect-square lg:aspect-auto lg:min-h-[650px] overflow-hidden order-2 lg:order-1"
        >
          <Image
            src="/images/first-day-out.jpg"
            alt="P Yungin - First Day Out"
            fill
            className="object-cover object-[40%_center]"
          />
          {/* Scan lines overlay */}
          <div className="absolute inset-0 scan-lines opacity-20" />
          {/* Corner accent */}
          <div className="absolute top-0 left-0 w-12 h-12 md:w-16 md:h-16 border-t-4 border-l-4 border-[#8B0000]" />
        </motion.div>

        {/* Text side */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="flex flex-col justify-center px-6 md:px-10 lg:px-20 py-12 md:py-16 lg:py-24 bg-[#080808] relative order-1 lg:order-2"
        >
          {/* Corner decorations */}
          <div className="absolute top-8 right-8 w-12 h-12 border-t border-r border-white/10 hidden md:block" />
          <div className="absolute bottom-8 left-8 w-12 h-12 border-b border-l border-white/10 hidden md:block" />
          
          <span className="tape-label mb-6 md:mb-8 self-start">Out Now</span>
          
          <p className="text-[#C9A84C] text-xs tracking-[0.4em] font-bold mb-3 md:mb-4 uppercase">New Single / 2026</p>
          
          <h2
            className="font-horst text-white leading-[0.9] mb-4 md:mb-6 glitch"
            data-text="FIRST DAY OUT"
            style={{ fontSize: 'clamp(2.25rem, 5.5vw, 4.5rem)' }}
          >
            FIRST<br />DAY OUT
          </h2>
          
          <div className="w-16 md:w-20 h-1 bg-[#8B0000] mb-6 md:mb-8" />
          
          <p className="text-white/50 text-sm md:text-base leading-relaxed mb-8 md:mb-10 max-w-md">
            The new one. Fresh off the release, P Yungin hits the studio and gets straight to work.
            Watch &ldquo;First Day Out&rdquo; now on YouTube.
          </p>

          {/* Platform buttons with logos */}
          <div className="flex flex-wrap gap-2.5 md:gap-3">
            {platforms.map((p) => (
              <a
                key={p.key}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rough-edge bg-[#141414] border border-white/10 hover:border-white/30 hover:bg-[#1c1c1c] text-white text-[10px] md:text-[11px] tracking-[0.15em] md:tracking-[0.2em] font-bold px-3 md:px-4 py-2.5 md:py-3 transition-all flex items-center gap-2.5"
              >
                <PlatformLogo platform={p.key} className="w-5 h-5 md:w-6 md:h-6" />
                <span>{p.label}</span>
              </a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
