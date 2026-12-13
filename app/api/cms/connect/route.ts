import { NextResponse } from 'next/server';

let connect = {
  instagram: '@plaqyungin',
  tiktok: '@plaqbabyyungin',
  twitter: '@P_Yungin',
  spotify: 'https://open.spotify.com/artist/...',
  appleMusic: 'https://music.apple.com/artist/...',
  youtube: 'https://youtube.com/@pyungin',
  email: 'booking@pyungin.com',
};

export async function GET() {
  return NextResponse.json(connect);
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    connect = { ...connect, ...body };
    return NextResponse.json({ success: true, connect });
  } catch {
    return NextResponse.json({ error: 'Failed to update' }, { status: 400 });
  }
}