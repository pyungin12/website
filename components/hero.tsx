'use client';

import { motion } from 'framer-motion';

export function Hero() {
  return (
    <section className="relative w-full h-screen min-h-[800px] overflow-hidden">
      {/* Full-bleed background photo */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/images/portrait-2.jpeg)' }}
      />

      {/* Harsh gradient overlays for grunge feel */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/60 via-transparent to-[#0a0a0a]/40" />
      
      {/* Scan lines overlay */}
      <div className="absolute inset-0 scan-lines opacity-30" />
      
      {/* Red accent stripe */}
      <div className="absolute top-0 left-0 w-1 sm:w-2 h-full bg-[#8B0000]" />

      {/* Content — centered on mobile, bottom-left on desktop */}
      <div className="absolute inset-0 flex items-center sm:items-end justify-center sm:justify-start px-6 sm:px-8 lg:px-20 pb-20 sm:pb-20 lg:pb-28">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="sm:text-left text-center w-full max-w-full"
        >
          {/* Tape label */}
          <div className="mb-4 sm:mb-6 flex sm:justify-start justify-center">
            <span className="tape-label text-xs sm:text-[10px]">Official Artist</span>
          </div>

          {/* Giant distressed name */}
          <h1
            className="font-horst text-white leading-[0.85] mb-4 sm:mb-6 glitch tracking-tight"
            data-text="P YUNGIN"
            style={{ fontSize: 'clamp(3rem, 15vw, 16rem)' }}
          >
            P YUNGIN
          </h1>


          {/* New release line */}
          <a
            href="https://www.youtube.com/watch?v=kshW4yIlOLM"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center sm:justify-start gap-3 mb-6 sm:mb-8 w-full sm:w-auto"
          >
            <span className="hidden sm:block w-2 h-2 bg-[#FF0000] animate-pulse" />
            <span className="text-[10px] sm:text-[11px] tracking-[0.25em] font-bold text-white/70 group-hover:text-white transition-colors uppercase text-center sm:text-left">
              New Single &mdash; First Day Out (Official Video)
            </span>
          </a>

          {/* CTA row — raw buttons */}
          <div className="flex flex-wrap gap-3 sm:gap-4 justify-center sm:justify-start">
            <a
              href="#music"
              className="rough-edge bg-[#8B0000] text-white text-[10px] sm:text-[11px] tracking-[0.2em] sm:tracking-[0.25em] font-bold px-6 sm:px-10 py-3 sm:py-4 hover:bg-[#a00000] transition-colors duration-200 uppercase"
            >
              Stream Now
            </a>
            <a
              href="/shop"
              className="rough-edge border-2 border-white/40 text-white text-[10px] sm:text-[11px] tracking-[0.2em] sm:tracking-[0.25em] font-bold px-6 sm:px-10 py-3 sm:py-4 hover:border-[#C9A84C] hover:text-[#C9A84C] transition-all duration-200 uppercase"
            >
              Shop
            </a>
          </div>
        </motion.div>
      </div>

      {/* Side text — vertical */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden lg:block">
        <p className="text-white/20 text-[10px] tracking-[0.4em] uppercase font-bold rotate-90 origin-center whitespace-nowrap">
          Official Artist Website
        </p>
      </div>

      {/* Bottom corner year stamp */}
      <div className="absolute bottom-4 sm:bottom-8 right-4 sm:right-8 lg:right-20">
        <p className="text-white/10 text-[50px] sm:text-[80px] lg:text-[120px] font-horst leading-none">
          26
        </p>
      </div>
    </section>
  );
}
