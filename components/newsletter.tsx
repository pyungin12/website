'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <section className="bg-gradient-to-b from-[#0d0d0d] to-[#0a0a0a] relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-px h-full bg-gradient-to-b from-[#8B0000] via-transparent to-transparent" />
      <div className="absolute top-0 right-0 w-px h-full bg-gradient-to-b from-transparent via-[#C9A84C]/30 to-transparent" />
      
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-3">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full border border-[#C9A84C]/10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-[#C9A84C]/10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-[#C9A84C]/10" />
      </div>

      <div className="relative px-8 lg:px-20 py-20 lg:py-32">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-2 border border-[#C9A84C]/30 text-[#C9A84C] text-[10px] tracking-[0.3em] font-bold uppercase mb-6">
            Stay Connected
          </span>
          <h2 className="font-horst text-white text-4xl lg:text-5xl mb-4 glitch" data-text="JOIN THE MOVEMENT">
            JOIN THE MOVEMENT
          </h2>
          <p className="text-white/50 text-sm max-w-md mx-auto leading-relaxed">
            Get exclusive updates, early access to tickets, behind-the-scenes content, and first notice of new releases.
          </p>
        </motion.div>

        {/* Form */}
        {!submitted ? (
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="max-w-xl mx-auto"
          >
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-grow relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="w-full bg-[#111] border border-white/10 px-6 py-4 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#C9A84C]/50 transition-colors rough-edge"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="rough-edge bg-[#8B0000] text-white text-[11px] tracking-[0.2em] font-bold px-8 py-4 hover:bg-[#a00000] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 min-w-[160px]"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>JOINING</span>
                  </>
                ) : (
                  <span>SUBSCRIBE</span>
                )}
              </button>
            </div>
            
            {/* Privacy note */}
            <p className="text-white/20 text-[10px] text-center mt-4 tracking-wider">
              No spam. Unsubscribe anytime. Your email stays private.
            </p>
          </motion.form>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-xl mx-auto"
          >
            <div className="w-16 h-16 mx-auto mb-6 bg-[#8B0000] rough-edge flex items-center justify-center">
              <span className="text-white text-2xl">✓</span>
            </div>
            <h3 className="font-horst text-white text-2xl mb-2">YOU'RE IN</h3>
            <p className="text-white/50 text-sm">
              Welcome to the PYUNGIN family. Check your inbox for confirmation.
            </p>
          </motion.div>
        )}

        {/* Social proof */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="flex items-center justify-center gap-8 mt-16 pt-12 border-t border-white/10"
        >
          <div className="text-center">
            <p className="font-horst text-white text-2xl">12K+</p>
            <p className="text-white/30 text-[10px] tracking-[0.15em] uppercase">Subscribers</p>
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div className="text-center">
            <p className="font-horst text-white text-2xl">2019</p>
            <p className="text-white/30 text-[10px] tracking-[0.15em] uppercase">Since</p>
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div className="text-center">
            <p className="font-horst text-[#C9A84C] text-2xl">14+</p>
            <p className="text-white/30 text-[10px] tracking-[0.15em] uppercase">Projects</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}