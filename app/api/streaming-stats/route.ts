import { NextResponse } from 'next/server';

let streamingStats = {
  spotify: {
    monthlyListeners: 0,
    followers: 0,
    streams: 0,
    topCities: [],
    topTracks: [],
    recentGrowth: {
      listeners: 0,
      followers: 0,
      streams: 0,
    },
  },
  appleMusic: {
    listeners: 0,
    plays: 0,
    topAlbums: [],
  },
  youtube: {
    subscribers: 0,
    views: 0,
    watchTime: 0,
    topVideos: [],
  },
  soundcloud: {
    followers: 0,
    plays: 0,
    likes: 0,
  },
  totals: {
    totalStreams: 0,
    totalFollowers: 0,
    totalMonthlyListeners: 0,
  },
  lastUpdated: new Date().toISOString(),
};

export async function GET() {
  return NextResponse.json({
    ...streamingStats,
    lastUpdated: new Date().toISOString(),
  }, {
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    streamingStats = {
      ...body,
      lastUpdated: new Date().toISOString(),
    };
    return NextResponse.json({ success: true, lastUpdated: streamingStats.lastUpdated });
  } catch {
    return NextResponse.json({ error: 'Failed to update stats' }, { status: 400 });
  }
}