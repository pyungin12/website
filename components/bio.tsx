'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

export function Bio() {
  return (
    <section id="about" className="bg-[#0a0a0a] relative">
      {/* Section header */}
      <div className="border-t border-b border-white/10 px-8 lg:px-20 py-4 flex items-center gap-6">
        <div className="w-3 h-3 bg-[#8B0000]" />
        <span className="text-[10px] tracking-[0.4em] text-white/50 font-bold uppercase">The Artist</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Large portrait photo */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.9 }}
          viewport={{ once: true }}
          className="relative w-full aspect-[3/4] lg:aspect-auto lg:min-h-[800px] order-2 lg:order-1 overflow-hidden"
        >
          <Image
            src="/images/portrait-1.jpeg"
            alt="P Yungin"
            fill
            className="object-cover object-top"
          />
          {/* Scan lines */}
          <div className="absolute inset-0 scan-lines opacity-20" />
          {/* Gradient fade */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0a0a0a]/60 hidden lg:block" />
          {/* Bottom fade */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
          
          {/* Corner accent */}
          <div className="absolute bottom-8 left-8 w-16 h-16 border-b-4 border-l-4 border-[#C9A84C]" />
        </motion.div>

        {/* Bio text */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          viewport={{ once: true }}
          className="flex flex-col justify-center px-10 lg:px-20 py-20 lg:py-28 order-1 lg:order-2 relative"
        >
          {/* Corner decorations */}
          <div className="absolute top-12 right-12 w-16 h-16 border-t border-r border-white/10 hidden lg:block" />
          
          <span className="tape-label mb-8 self-start">Bio</span>

          <h2
            className="font-horst text-white leading-[0.9] mb-6"
            style={{ fontSize: 'clamp(3rem, 6vw, 5.5rem)' }}
          >
            P YUNGIN
          </h2>
          
          <p className="text-[#C9A84C] text-xs tracking-[0.3em] font-bold mb-8 uppercase">
            Plaquemine, Louisiana
          </p>

          <div className="w-16 h-1 bg-[#8B0000] mb-8" />

          <p className="text-white/60 text-base leading-relaxed mb-6 max-w-lg">
            P Yungin is a rapper, songwriter, and recording artist from Plaquemine, Louisiana. 
            With a sound rooted in Southern hip-hop and a pen sharpened by street wisdom, 
            he delivers raw, introspective music that resonates with listeners nationwide.
          </p>
          <p className="text-white/60 text-base leading-relaxed mb-6 max-w-lg">
            Since dropping his first project in 2019, P Yungin has built an impressive catalog 
            of 14 releases including 11 albums/mixtapes and 3 EPs. From the gritty realism of 
            "Young N***a Reload" to the refined hunger of "KAMREIN," each project tells a story 
            of growth, grind, and relentless pursuit of greatness.
          </p>
          <p className="text-white/60 text-base leading-relaxed mb-12 max-w-lg">
            With NRA Records, P Yungin continues to push boundaries 
            while staying true to his roots. With millions of streams and a growing dedicated fanbase, 
            he's proving that authentic artistry still wins in today's game.
          </p>

          {/* Stats row */}
          <div className="flex items-stretch gap-0 border-t border-white/10 pt-10">
            <div className="flex-1 pr-6 lg:pr-10">
              <p
                className="text-[#C9A84C] font-bold leading-none mb-2"
                style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
              >
                14
              </p>
              <p className="text-white/40 text-[10px] tracking-[0.25em] uppercase font-bold">Projects</p>
            </div>
            <div className="flex-1 px-6 lg:px-10 border-l border-white/10">
              <p
                className="text-[#C9A84C] font-bold leading-none mb-2"
                style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
              >
                35M+
              </p>
              <p className="text-white/40 text-[10px] tracking-[0.25em] uppercase font-bold">Streams</p>
            </div>
            <div className="flex-1 pl-6 lg:pl-10 border-l border-white/10">
              <p
                className="text-[#C9A84C] font-bold leading-none mb-2"
                style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
              >
                2019
              </p>
              <p className="text-white/40 text-[10px] tracking-[0.25em] uppercase font-bold">Since</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
