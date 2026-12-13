'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export function Countdown() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    // Set target date to 30 days from now for demo
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 30);
    targetDate.setHours(20, 0, 0, 0);

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = targetDate.getTime() - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      }
    };

    const timer = setInterval(calculateTimeLeft, 1000);
    calculateTimeLeft();

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="bg-[#0a0a0a] relative py-20 lg:py-32 overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#8B0000]/10 via-transparent to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[600px] bg-[#8B0000]/5 blur-[150px] rounded-full" />
      </div>

      <div className="relative px-8 lg:px-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Label */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <span className="inline-block px-4 py-2 bg-[#8B0000] text-white text-[10px] tracking-[0.3em] font-bold uppercase mb-6 rough-edge">
              Coming Soon
            </span>
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
            className="font-horst text-white text-4xl md:text-5xl lg:text-6xl mb-4 glitch"
            data-text="NEXT PROJECT"
          >
            NEXT PROJECT
          </motion.h2>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-white/50 text-sm md:text-base mb-12 max-w-lg mx-auto"
          >
            Something big is brewing. Stay tuned for an announcement that will change everything.
          </motion.p>

          {/* Countdown */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            viewport={{ once: true }}
            className="grid grid-cols-4 gap-4 md:gap-8 mb-12"
          >
            {[
              { value: timeLeft.days, label: 'Days' },
              { value: timeLeft.hours, label: 'Hours' },
              { value: timeLeft.minutes, label: 'Minutes' },
              { value: timeLeft.seconds, label: 'Seconds' },
            ].map((item, idx) => (
              <div key={idx} className="text-center">
                <div className="relative">
                  <div className="bg-[#111] border border-white/10 p-4 md:p-6 rough-edge">
                    <motion.span
                      key={item.value}
                      initial={{ scale: 1.2, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="font-horst text-white text-3xl md:text-5xl lg:text-6xl block"
                    >
                      {String(item.value).padStart(2, '0')}
                    </motion.span>
                  </div>
                  {/* Glow effect */}
                  <div className="absolute -inset-px bg-gradient-to-b from-[#8B0000]/20 to-transparent rounded-lg -z-10" />
                </div>
                <p className="text-white/30 text-[10px] tracking-[0.2em] uppercase mt-3 font-bold">
                  {item.label}
                </p>
              </div>
            ))}
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button className="rough-edge bg-[#8B0000] text-white text-[10px] md:text-[11px] tracking-[0.2em] font-bold px-8 py-4 hover:bg-[#a00000] transition-colors">
              GET NOTIFIED
            </button>
            <button className="rough-edge border border-white/20 text-white text-[10px] md:text-[11px] tracking-[0.2em] font-bold px-8 py-4 hover:border-white/40 transition-colors">
              WATCH TRAILER
            </button>
          </motion.div>
        </div>
      </div>

      {/* Decorative lines */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#8B0000]/50 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#C9A84C]/30 to-transparent" />
    </section>
  );
}