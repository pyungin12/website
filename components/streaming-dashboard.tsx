'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SpotifyIcon, AppleMusicIcon, YouTubeIcon, SoundCloudIcon } from './platform-icons';

interface StreamingStats {
  spotify: {
    monthlyListeners: number;
    followers: number;
    streams: number;
    topCities: { name: string; streams: number }[];
    topTracks: { title: string; streams: number }[];
    recentGrowth: { listeners: number; followers: number; streams: number };
  };
  appleMusic: {
    listeners: number;
    plays: number;
    topAlbums: { title: string; plays: number }[];
  };
  youtube: {
    subscribers: number;
    views: number;
    watchTime: number;
    topVideos: { title: string; views: number; likes: number }[];
  };
  soundcloud: {
    followers: number;
    plays: number;
    likes: number;
  };
  totals: {
    totalStreams: number;
    totalFollowers: number;
    totalMonthlyListeners: number;
  };
  lastUpdated: string;
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toLocaleString();
}

function formatTime(num: number): string {
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(1) + 'B';
  }
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toLocaleString();
}

function AnimatedCounter({ value, duration = 2 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const endTime = startTime + duration * 1000;
    
    const animate = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / (duration * 1000), 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.floor(value * easeOut));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [value, duration]);

  return <span>{displayValue.toLocaleString()}</span>;
}

function StatCard({ icon: Icon, label, value, growth, color, delay }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  growth: number;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="relative group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="bg-[#0d0d0d] border border-white/10 p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: color }} />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-white/10" />
        
        <div className="flex items-center gap-3 mb-4">
          <Icon className="w-6 h-6" style={{ color }} />
          <span className="text-white/40 text-xs tracking-[0.2em] uppercase font-bold">{label}</span>
        </div>
        
         <p className="font-sans text-white text-3xl md:text-4xl mb-2 font-bold tracking-tight">
           {formatTime(value)}
         </p>
        
        <div className="flex items-center gap-2">
          <span className="text-green-400 text-xs font-bold">↑{growth}%</span>
          <span className="text-white/30 text-[10px]">this month</span>
        </div>
      </div>
    </motion.div>
  );
}

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const percentage = (value / max) * 100;
  
  return (
    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
      />
    </div>
  );
}

export function StreamingDashboard() {
  const [stats, setStats] = useState<StreamingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'spotify' | 'youtube' | 'cities'>('overview');

  const fetchStats = useCallback(async () => {
    try {
      const response = await fetch('/api/streaming-stats');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setStats(data);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, [fetchStats]);

  if (loading) {
    return (
      <section className="bg-[#0a0a0a] px-6 md:px-12 lg:px-20 py-16 md:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-[#8B0000] border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </section>
    );
  }

  if (error || !stats) {
    return null;
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'spotify', label: 'Spotify' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'cities', label: 'Top Cities' },
  ] as const;

  return (
    <section className="bg-[#0a0a0a] px-6 md:px-12 lg:px-20 py-16 md:py-24 border-b border-white/10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-[10px] tracking-[0.4em] text-white/40 font-bold uppercase">Live Dashboard</span>
            </div>
            <h2 className="font-horst text-white" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
              STREAMING STATS
            </h2>
            <p className="text-white/30 text-xs mt-2">
              Last updated: {new Date(stats.lastUpdated).toLocaleString()}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-white/5 p-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs tracking-[0.15em] font-bold uppercase transition-all ${
                  activeTab === tab.id
                    ? 'bg-[#8B0000] text-white'
                    : 'text-white/40 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Grid */}
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Main Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  icon={SpotifyIcon}
                  label="Monthly Listeners"
                  value={stats.totals.totalMonthlyListeners}
                  growth={12.4}
                  color="#1DB954"
                  delay={0}
                />
                <StatCard
                  icon={SpotifyIcon}
                  label="Total Followers"
                  value={stats.totals.totalFollowers}
                  growth={8.7}
                  color="#1DB954"
                  delay={0.1}
                />
                <StatCard
                  icon={YouTubeIcon}
                  label="YouTube Views"
                  value={stats.youtube.views}
                  growth={15.2}
                  color="#FF0000"
                  delay={0.2}
                />
                <StatCard
                  icon={SpotifyIcon}
                  label="Total Streams"
                  value={stats.totals.totalStreams}
                  growth={12.8}
                  color="#C9A84C"
                  delay={0.3}
                />
              </div>

              {/* Platform Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-[#0d0d0d] border border-white/10 p-8">
                  <h3 className="text-[#C9A84C] text-[10px] tracking-[0.3em] font-bold uppercase mb-6">Platform Breakdown</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <SpotifyIcon className="w-5 h-5 text-[#1DB954]" />
                          <span className="text-white/60 text-sm">Spotify</span>
                        </div>
                        <span className="text-white text-sm font-bold">{formatTime(stats.spotify.streams)}</span>
                      </div>
                      <ProgressBar value={stats.spotify.streams} max={stats.totals.totalStreams} color="#1DB954" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <AppleMusicIcon className="w-5 h-5 text-[#FA243C]" />
                          <span className="text-white/60 text-sm">Apple Music</span>
                        </div>
                        <span className="text-white text-sm font-bold">{formatTime(stats.appleMusic.plays)}</span>
                      </div>
                      <ProgressBar value={stats.appleMusic.plays} max={stats.totals.totalStreams} color="#FA243C" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <YouTubeIcon className="w-5 h-5 text-[#FF0000]" />
                          <span className="text-white/60 text-sm">YouTube</span>
                        </div>
                        <span className="text-white text-sm font-bold">{formatTime(stats.youtube.views)}</span>
                      </div>
                      <ProgressBar value={stats.youtube.views} max={stats.totals.totalStreams * 1.5} color="#FF0000" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <SoundCloudIcon className="w-5 h-5 text-[#FF5500]" />
                          <span className="text-white/60 text-sm">SoundCloud</span>
                        </div>
                        <span className="text-white text-sm font-bold">{formatTime(stats.soundcloud.plays)}</span>
                      </div>
                      <ProgressBar value={stats.soundcloud.plays} max={stats.totals.totalStreams} color="#FF5500" />
                    </div>
                  </div>
                </div>

                <div className="bg-[#0d0d0d] border border-white/10 p-8">
                  <h3 className="text-[#C9A84C] text-[10px] tracking-[0.3em] font-bold uppercase mb-6">Top Tracks</h3>
                  <div className="space-y-3">
                    {stats.spotify.topTracks.slice(0, 5).map((track, i) => (
                      <motion.div
                        key={track.title}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-center gap-4"
                      >
                        <span className="text-white/20 text-xs w-6">#{i + 1}</span>
                        <div className="flex-1">
                          <p className="text-white text-sm font-bold">{track.title}</p>
                          <p className="text-white/40 text-xs">{formatTime(track.streams)} streams</p>
                        </div>
                        <div className="w-16">
                          <ProgressBar value={track.streams} max={stats.spotify.topTracks[0].streams} color="#C9A84C" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'spotify' && (
            <motion.div
              key="spotify"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              <div className="space-y-6">
                <div className="bg-[#0d0d0d] border border-white/10 p-8">
                  <h3 className="text-[#C9A84C] text-[10px] tracking-[0.3em] font-bold uppercase mb-6">Spotify Stats</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-white/40 text-xs mb-1">Monthly Listeners</p>
                      <p className="font-sans text-white text-2xl font-bold">{formatNumber(stats.spotify.monthlyListeners)}</p>
                      <p className="text-green-400 text-xs">↑{stats.spotify.recentGrowth.listeners}%</p>
                    </div>
                    <div>
                      <p className="text-white/40 text-xs mb-1">Followers</p>
                      <p className="font-sans text-white text-2xl font-bold">{formatNumber(stats.spotify.followers)}</p>
                      <p className="text-green-400 text-xs">↑{stats.spotify.recentGrowth.followers}%</p>
                    </div>
                    <div>
                      <p className="text-white/40 text-xs mb-1">Total Streams</p>
                      <p className="font-sans text-white text-2xl font-bold">{formatNumber(stats.spotify.streams)}</p>
                      <p className="text-green-400 text-xs">↑{stats.spotify.recentGrowth.streams}%</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-[#0d0d0d] border border-white/10 p-8">
                <h3 className="text-[#C9A84C] text-[10px] tracking-[0.3em] font-bold uppercase mb-6">Top Albums</h3>
                <div className="space-y-4">
                  {stats.appleMusic.topAlbums.map((album, i) => (
                    <div key={album.title} className="flex items-center gap-4">
                      <span className="text-white/20 text-xs w-6">#{i + 1}</span>
                      <div className="flex-1">
                        <p className="text-white text-sm font-bold">{album.title}</p>
                        <p className="text-white/40 text-xs">{formatNumber(album.plays)} plays</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'youtube' && (
            <motion.div
              key="youtube"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              <div className="bg-[#0d0d0d] border border-white/10 p-8">
                <h3 className="text-[#C9A84C] text-[10px] tracking-[0.3em] font-bold uppercase mb-6">YouTube Stats</h3>
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <p className="text-white/40 text-xs mb-1">Subscribers</p>
                    <p className="font-sans text-white text-2xl font-bold">{formatNumber(stats.youtube.subscribers)}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-xs mb-1">Total Views</p>
                    <p className="font-sans text-white text-2xl font-bold">{formatNumber(stats.youtube.views)}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-xs mb-1">Watch Time (hrs)</p>
                    <p className="font-sans text-white text-2xl font-bold">{formatNumber(stats.youtube.watchTime / 3600)}</p>
                  </div>
                </div>
              </div>
              <div className="bg-[#0d0d0d] border border-white/10 p-8">
                <h3 className="text-[#C9A84C] text-[10px] tracking-[0.3em] font-bold uppercase mb-6">Top Videos</h3>
                <div className="space-y-4">
                  {stats.youtube.topVideos.map((video, i) => (
                    <div key={video.title} className="flex items-center gap-4">
                      <span className="text-white/20 text-xs w-6">#{i + 1}</span>
                      <div className="flex-1">
                        <p className="text-white text-sm font-bold">{video.title}</p>
                        <p className="text-white/40 text-xs">{formatNumber(video.views)} views • {formatNumber(video.likes)} likes</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'cities' && (
            <motion.div
              key="cities"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-[#0d0d0d] border border-white/10 p-8"
            >
              <h3 className="text-[#C9A84C] text-[10px] tracking-[0.3em] font-bold uppercase mb-6">Top Cities (Spotify)</h3>
              <div className="space-y-4">
                {stats.spotify.topCities.map((city, i) => (
                  <motion.div
                    key={city.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-4"
                  >
                    <span className="text-white/20 text-xs w-8 font-bold">#{i + 1}</span>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-white text-sm font-bold">{city.name}</span>
                        <span className="text-white/40 text-xs">{formatNumber(city.streams)}</span>
                      </div>
                      <ProgressBar value={city.streams} max={stats.spotify.topCities[0].streams} color="#1DB954" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
