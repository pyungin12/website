'use client';

import { motion } from 'framer-motion';
import { Nav } from '@/components/nav';
import { Footer } from '@/components/footer';

export default function ShopPage() {
  return (
    <main className="bg-[#0a0a0a] text-white min-h-screen">
      <Nav />
      
      {/* Noise overlay */}
      <div className="noise-overlay" />

      {/* Hero */}
      <section className="pt-24 md:pt-28 lg:pt-36 pb-12 md:pb-16 px-6 md:px-8 lg:px-20 border-b border-white/10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-[#8B0000]" />
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="tape-label mb-6 inline-block">Official Merch</span>
          
          <h1 
            className="font-display text-white leading-none mb-6 glitch"
            data-text="SHOP"
            style={{ fontSize: 'clamp(4rem, 12vw, 10rem)' }}
          >
            SHOP
          </h1>
          
          <p className="text-white/50 text-base max-w-lg">
            Official P Yungin merchandise. New drops coming soon.
          </p>
        </motion.div>
      </section>

      {/* Empty state */}
      <section className="px-6 md:px-8 lg:px-20 py-20 md:py-32 min-h-[50vh] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center max-w-lg"
        >
          <div className="w-16 h-16 mx-auto mb-8 border-2 border-white/20 flex items-center justify-center rough-edge">
            <span className="text-2xl">✕</span>
          </div>
          
          <h2 className="font-display text-white text-2xl md:text-3xl mb-4">
            COMING SOON
          </h2>
          
          <p className="text-white/40 text-sm mb-8">
            New merchandise and products dropping soon. Sign up below to get notified when we launch.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="YOUR EMAIL"
              className="flex-1 bg-[#111] border border-white/20 text-white text-[11px] tracking-[0.15em] px-6 py-4 placeholder:text-white/30 focus:outline-none focus:border-[#C9A84C] rough-edge"
            />
            <button className="rough-edge bg-[#8B0000] text-white text-[11px] tracking-[0.2em] font-bold px-8 py-4 hover:bg-[#a00000] transition-colors">
              NOTIFY ME
            </button>
          </div>
        </motion.div>
      </section>

      <Footer />
    </main>
  );
}