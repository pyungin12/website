'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { PlatformLogo, type PlatformKey } from './platform-icons';

type Album = {
  title: string;
  year: string;
  image: string;
  type: string;
  tracks: number;
  featured?: boolean;
  streamingLinks?: { name: string; href: string; key?: PlatformKey }[];
};

const kamreinLinks: { name: string; href: string; key?: PlatformKey }[] = [
  { name: 'Spotify', href: 'https://open.spotify.com/album/5EUG8DRV3dbUrWTfXgjH74', key: 'spotify' },
  { name: 'Apple Music', href: 'https://music.apple.com/album/kamrein', key: 'apple-music' },
  { name: 'Amazon Music', href: 'https://music.amazon.com/albums/B0GT7JYLD6', key: 'amazon-music' },
  { name: 'Tidal', href: 'https://tidal.com/album/508569176', key: 'tidal' },
  { name: 'YouTube Music', href: 'https://music.youtube.com/playlist?list=OLAK5uy_lC8ZkQgZylt1Qwuxvr0w2rjev9vvnyFtw', key: 'youtube' },
  { name: 'SoundCloud', href: 'https://soundcloud.com/pyungin46939/sets/kamrein-1', key: 'soundcloud' },
  { name: 'Deezer', href: 'https://www.deezer.com/us/album/943622131', key: 'deezer' },
];

const defaultAlbums: Album[] = [
  {
    title: 'KAMREIN',
    year: '2026',
    image: '/images/album-kamrein.jpg',
    type: 'Album',
    tracks: 12,
    featured: true,
    streamingLinks: kamreinLinks,
  },
  {
    title: 'DOWN IN THE DUMPS',
    year: '2024',
    image: '/images/album-down-in-the-dumps.jpg',
    type: 'Album',
    tracks: 14,
  },
  {
    title: 'ALONE',
    year: '2024',
    image: '/images/album-alone.jpg',
    type: 'EP',
    tracks: 6,
  },
  {
    title: 'SONS OF KAM',
    year: '2024',
    image: '/images/album-sons-of-kam.jpg',
    type: 'EP',
    tracks: 8,
  },
  {
    title: 'TRENT MODE',
    year: '2024',
    image: '/images/album-trent-mode.jpg',
    type: 'EP',
    tracks: 7,
  },
  {
    title: 'LIFE AT SEVENTEEN',
    year: '2023',
    image: '/images/album-life-at-seventeen.jpg',
    type: 'Album',
    tracks: 15,
  },
  {
    title: 'KAM',
    year: '2022',
    image: '/images/album-kam.jpg',
    type: 'Album',
    tracks: 12,
  },
  {
    title: 'DOY',
    year: '2022',
    image: '/images/album-doy.jpg',
    type: 'Album',
    tracks: 10,
  },
  {
    title: 'RETALIATION',
    year: '2021',
    image: '/images/album-retaliation.png',
    type: 'Album',
    tracks: 14,
  },
  {
    title: 'LET ME GO HOME ALONE',
    year: '2021',
    image: '/images/album-let-me-go-home-alone.png',
    type: 'Album',
    tracks: 11,
  },
  {
    title: 'GO UP LIKE A JET',
    year: '2020',
    image: '/images/album-go-up-like-a-jet.jpg',
    type: 'Mixtape',
    tracks: 13,
  },
  {
    title: 'SAMM MODE',
    year: '2020',
    image: '/images/album-samm-mode.jpg',
    type: 'Album',
    tracks: 10,
  },
  {
    title: 'RICO SAMM',
    year: '2020',
    image: '/images/album-rico-samm.jpg',
    type: 'Mixtape',
    tracks: 9,
  },
  {
    title: 'YOUNG N***A RELOAD',
    year: '2019',
    image: '/images/album-young-nizzle-reload.jpg',
    type: 'Mixtape',
    tracks: 8,
  },
];

const typeLabel: Record<string, string> = {
  album: 'Album',
  ep: 'EP',
  mixtape: 'Mixtape',
  single: 'Single',
};

export function Discography() {
  // Releases saved in the management portal win over the built-in list.
  const [remote, setRemote] = useState<Album[] | null>(null);

  useEffect(() => {
    fetch('/api/releases')
      .then((r) => r.json())
      .then((data) => {
        const published = (data.releases ?? []).filter((r: any) => r.status === 'published');
        if (published.length === 0) return;
        setRemote(
          published.map((r: any, i: number) => {
            const links: { name: string; href: string; key?: PlatformKey }[] = [];
            if (r.links?.spotify) links.push({ name: 'Spotify', href: r.links.spotify, key: 'spotify' });
            if (r.links?.appleMusic) links.push({ name: 'Apple Music', href: r.links.appleMusic, key: 'apple-music' });
            if (r.links?.youtube) links.push({ name: 'YouTube Music', href: r.links.youtube, key: 'youtube' });
            const album: Album = {
              title: String(r.title).toUpperCase(),
              year: String(r.year),
              image: r.cover || '/images/album-kamrein.jpg',
              type: typeLabel[r.type] ?? 'Album',
              tracks: r.trackKeys?.length ?? 0,
              featured: i === 0,
              streamingLinks: links,
            };
            return album;
          })
        );
      })
      .catch(() => {});
  }, []);

  const albums = remote && remote.length > 0 ? remote : defaultAlbums;
  const featuredAlbum = albums.find(a => a.featured) || albums[0];

  return (
    <section id="discography" className="bg-[#0a0a0a] relative">
      {/* Section header */}
      <div className="border-t border-b border-white/10 px-8 lg:px-20 py-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-6">
          <div className="w-3 h-3 bg-[#8B0000]" />
          <h2 className="font-horst text-white text-3xl lg:text-4xl tracking-wide">DISCOGRAPHY</h2>
        </div>
        <span className="text-white/30 text-xs tracking-[0.3em] font-bold uppercase hidden sm:block">
          {albums.length} Releases
        </span>
      </div>

      {/* Featured album — full width hero treatment */}
      <div className="relative">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 lg:grid-cols-2"
        >
          {/* Album art */}
          <div className="relative aspect-square lg:aspect-auto lg:h-[700px] overflow-hidden">
            <Image
              src={featuredAlbum.image}
              alt={featuredAlbum.title}
              fill
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0a0a0a]/50 hidden lg:block" />
            {/* Scan lines */}
            <div className="absolute inset-0 scan-lines opacity-20" />
          </div>

          {/* Album info */}
          <div className="bg-[#0d0d0d] p-10 lg:p-16 flex flex-col justify-center relative">
            {/* Corner decorations */}
            <div className="absolute top-0 right-0 w-20 h-20 border-t-2 border-r-2 border-[#8B0000]" />
            <div className="absolute bottom-0 left-0 w-20 h-20 border-b-2 border-l-2 border-[#8B0000]" />
            
            <span className="tape-label mb-8 self-start">Latest Release</span>
            
            <p className="text-[#C9A84C] text-xs tracking-[0.4em] font-bold mb-4 uppercase">
              {featuredAlbum.year} / {featuredAlbum.tracks} Tracks
            </p>
            
            <h3 
              className="font-horst text-white leading-none mb-6 glitch"
              data-text={featuredAlbum.title}
              style={{ fontSize: 'clamp(3rem, 8vw, 7rem)' }}
            >
              {featuredAlbum.title}
            </h3>
            
            <div className="w-16 h-1 bg-[#8B0000] mb-8" />
            
            <p className="text-white/50 text-base leading-relaxed mb-10 max-w-md">
              The latest chapter. P Yungin returns with his most refined project yet. A complete body of work showcasing growth, hunger, and relentless energy.
            </p>

            {/* Streaming platform badges */}
            <div className="flex flex-wrap gap-3">
              {featuredAlbum.streamingLinks?.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rough-edge bg-[#1a1a1a] border border-white/10 hover:border-white/30 hover:bg-[#2a2a2a] transition-all flex items-center gap-2 px-3 py-2"
                >
                  {link.key && <PlatformLogo platform={link.key} className="w-5 h-5" />}
                  <span className="text-white text-[11px] tracking-wider font-bold uppercase">{link.name}</span>
                </a>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Album grid */}
      <div className="border-t border-white/10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {albums.slice(1).map((album, idx) => (
            <motion.a
              key={idx}
              href="#"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              viewport={{ once: true }}
              className="group relative block aspect-square overflow-hidden border-r border-b border-white/10 last:border-r-0"
            >
              <Image
                src={album.image}
                alt={album.title}
                fill
                className="object-cover object-center transition-transform duration-500 group-hover:scale-110"
              />

              {/* Dark overlay */}
              <div className="absolute inset-0 bg-[#0a0a0a]/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              {/* Scan lines on hover */}
              <div className="absolute inset-0 scan-lines opacity-0 group-hover:opacity-30 transition-opacity duration-300" />

              {/* Info overlay */}
              <div className="absolute inset-0 flex flex-col justify-end p-4 lg:p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <p className="text-[#C9A84C] text-[9px] tracking-[0.25em] font-bold mb-1 uppercase">
                  {album.type} / {album.year}
                </p>
                <p className="font-horst text-white text-xl lg:text-2xl leading-tight">{album.title}</p>
                <p className="text-white/40 text-[10px] tracking-[0.15em] mt-2 uppercase font-bold">
                  {album.tracks} Tracks
                </p>
              </div>

              {/* Year badge — always visible */}
              <div className="absolute top-3 left-3 bg-[#0a0a0a]/80 px-2 py-1">
                <span className="text-white/60 text-[9px] tracking-[0.15em] font-bold">{album.year}</span>
              </div>
            </motion.a>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10 px-8 lg:px-20 py-4 flex items-center justify-between">
        <p className="text-white/30 text-[10px] tracking-[0.2em] font-bold uppercase">
          {albums.length} Releases
        </p>
        <div className="flex gap-4">
          <span className="text-white/20 text-[10px] tracking-[0.15em]">2019 - 2026</span>
        </div>
      </div>
    </section>
  );
}