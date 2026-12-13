'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';

const tracks = [
  {
    id: '1',
    title: 'KAMREIN Intro',
    duration: '2:34',
    image: '/images/album-kamrein.jpg',
    audio: '/audio/kamrein-intro.mp3',
  },
  {
    id: '2',
    title: 'Grammy Freestyle',
    duration: '3:12',
    image: '/images/album-kamrein.jpg',
    audio: '/audio/grammy-freestyle.mp3',
  },
  {
    id: '3',
    title: 'No Sleep',
    duration: '2:58',
    image: '/images/album-kamrein.jpg',
    audio: '/audio/no-sleep.mp3',
  },
  {
    id: '4',
    title: 'Money Moves',
    duration: '3:45',
    image: '/images/album-kamrein.jpg',
    audio: '/audio/money-moves.mp3',
  },
];

export function AudioPlayer() {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const nextTrack = () => {
    setCurrentTrack((prev) => (prev + 1) % tracks.length);
  };

  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  useEffect(() => {
    if (audioRef.current) {
      isPlaying ? audioRef.current.play() : audioRef.current.pause();
    }
  }, [isPlaying]);

  return (
    <section className="bg-[#0a0a0a] relative">
      {/* Top border */}
      <div className="h-1 w-full bg-gradient-to-r from-[#8B0000] via-[#C9A84C] to-[#8B0000]" />
      
      <div className="border-t border-b border-white/10 px-8 lg:px-20 py-6 flex items-center gap-6">
        <div className="w-3 h-3 bg-[#1DB954]" />
        <span className="text-white/50 text-[10px] tracking-[0.4em] font-bold uppercase">
          Audio Player
        </span>
      </div>

      {/* Player */}
      <div className="px-8 lg:px-20 py-12 bg-gradient-to-b from-[#0d0d0d] to-[#0a0a0a]">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
            {/* Album art */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="relative w-full lg:w-64 aspect-square lg:aspect-auto lg:h-64 flex-shrink-0"
            >
              <div className="relative w-full h-full">
                <Image
                  src={tracks[currentTrack].image}
                  alt={tracks[currentTrack].title}
                  fill
                  className="object-cover rough-edge"
                />
                <div className="absolute inset-0 scan-lines opacity-30" />
                
                {/* Playing animation */}
                {isPlaying && (
                  <div className="absolute bottom-4 left-4 flex items-end gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <motion.div
                        key={i}
                        animate={{
                          height: [8, 20 + Math.random() * 10, 8],
                        }}
                        transition={{
                          duration: 0.5,
                          repeat: Infinity,
                          delay: i * 0.1,
                        }}
                        className="w-1 bg-[#1DB954] rounded-full"
                      />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Controls & Track list */}
            <div className="flex-grow flex flex-col justify-between">
              {/* Now playing */}
              <div className="mb-8">
                <p className="text-white/30 text-[10px] tracking-[0.3em] uppercase mb-2">Now Playing</p>
                <h3 className="font-horst text-white text-2xl lg:text-3xl mb-2">
                  {tracks[currentTrack].title}
                </h3>
                <p className="text-[#C9A84C] text-sm tracking-wider">KAMREIN (2026)</p>
              </div>

              {/* Progress bar */}
              <div className="mb-8">
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-[#1DB954]"
                  />
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-white/30 text-[10px]">0:00</span>
                  <span className="text-white/30 text-[10px]">{tracks[currentTrack].duration}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-6 mb-8">
                <button
                  onClick={prevTrack}
                  className="text-white/50 hover:text-white transition-colors p-2"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z" />
                  </svg>
                </button>
                <button
                  onClick={togglePlay}
                  className="w-16 h-16 bg-[#1DB954] rounded-full flex items-center justify-center hover:brightness-110 transition-all rough-edge"
                >
                  {isPlaying ? (
                    <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                    </svg>
                  ) : (
                    <svg className="w-8 h-8 text-black ml-1" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </button>
                <button
                  onClick={nextTrack}
                  className="text-white/50 hover:text-white transition-colors p-2"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 18l8.5-6L6 6v12zm2-8.14L11.03 12 8 14.14V9.86zM16 6h2v12h-2V6z" />
                  </svg>
                </button>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-4 mb-8">
                <svg className="w-4 h-4 text-white/30" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
                </svg>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-24 h-1 bg-white/10 appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
                />
              </div>
            </div>
          </div>

          {/* Track list */}
          <div className="mt-12 pt-8 border-t border-white/10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {tracks.map((track, idx) => (
                <button
                  key={track.id}
                  onClick={() => {
                    setCurrentTrack(idx);
                    setIsPlaying(true);
                  }}
                  className={`text-left p-4 rounded-lg transition-all ${
                    currentTrack === idx
                      ? 'bg-[#1DB954]/20 border border-[#1DB954]/30'
                      : 'bg-white/5 border border-transparent hover:bg-white/10'
                  }`}
                >
                  <p className="text-white text-sm font-bold mb-1 truncate">{track.title}</p>
                  <p className="text-white/30 text-xs">{track.duration}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hidden audio element */}
      <audio ref={audioRef} src={tracks[currentTrack].audio} loop />
    </section>
  );
}