import { NextResponse } from 'next/server';

let bio = {
  name: 'P YUNGIN',
  location: 'Plaquemine, Louisiana',
  since: '2019',
  projects: '14',
  streams: '35M+',
  bio1: 'P Yungin is a rapper, songwriter, and recording artist from Plaquemine, Louisiana.',
  bio2: 'Since dropping his first project in 2019, P Yungin has built an impressive catalog of 14 releases.',
  bio3: 'Signed to Never Broke Again / Atlantic Records, P Yungin continues to push boundaries.',
  portrait: '/images/portrait-1.jpeg',
};

export async function GET() {
  return NextResponse.json(bio);
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    bio = { ...bio, ...body };
    return NextResponse.json({ success: true, bio });
  } catch {
    return NextResponse.json({ error: 'Failed to update' }, { status: 400 });
  }
}