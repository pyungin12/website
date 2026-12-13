'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

export function Visuals() {
  const images = [
    { src: '/images/portrait-1.jpeg', alt: 'P Yungin portrait' },
    { src: '/images/portrait-2.jpeg', alt: 'Portrait 2' },
    { src: '/images/studio-1.jpeg', alt: 'Studio 1' },
    { src: '/images/studio-2.jpeg', alt: 'Studio session' },
    { src: '/images/studio-3.jpeg', alt: 'Recording' },
    { src: '/images/studio-4.jpeg', alt: 'Performance' },
    { src: '/images/profile-1.jpeg', alt: 'Profile shot' },
  ];

  return (
    <section id="gallery" className="bg-[#0a0a0a] relative">
      {/* Section header */}
      <div className="border-t border-b border-white/10 px-6 md:px-8 lg:px-20 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="w-3 h-3 bg-[#C9A84C]" />
          <span className="text-[10px] tracking-[0.4em] text-white/50 font-bold uppercase">Gallery</span>
        </div>
      </div>

      {/* Gallery header */}
      <div className="px-6 md:px-8 lg:px-20 py-12 md:py-16 relative">
        <span className="tape-label mb-6 inline-block">Behind The Scenes</span>
        <h2
          className="font-horst text-white leading-[0.9] glitch"
          data-text="VISUALS"
          style={{ fontSize: 'clamp(3rem, 8vw, 7rem)' }}
        >
          VISUALS
        </h2>
        {/* Decorative line */}
        <div className="absolute bottom-0 left-8 lg:left-20 right-8 lg:right-20 h-px bg-white/10" />
      </div>

      {/* Uniform grid - all images same size */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1">
        {images.map((image, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: idx * 0.05 }}
            viewport={{ once: true }}
            className="relative aspect-square overflow-hidden group"
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 scan-lines opacity-0 group-hover:opacity-30 transition-opacity duration-300" />
          </motion.div>
        ))}
      </div>
    </section>
  );
}