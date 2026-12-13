import { NextResponse } from 'next/server';

// Single page storage
let pageData = {
  id: 'home',
  name: 'Homepage',
  slug: '/',
  blocks: [
    { id: 'block-1', type: 'hero', name: 'Hero', enabled: true, content: { title: 'P YUNGIN', subtitle: '', tagline: '' }, style: { height: '100vh', bgColor: '#0a0a0a' } },
    { id: 'block-2', type: 'text', name: 'Bio Text', enabled: true, content: { text: 'P Yungin is a rapper, songwriter, and recording artist from Plaquemine, Louisiana.', align: 'left' }, style: { padding: '4rem 2rem', fontSize: '18px' } },
    { id: 'block-3', type: 'stats', name: 'Stats', enabled: true, content: { stats: [{ label: 'Streams', value: '35M+' }, { label: 'Projects', value: '14' }, { label: 'Since', value: '2019' }] }, style: {} },
    { id: 'block-4', type: 'links', name: 'Social Links', enabled: true, content: { instagram: '@plaqyungin', tiktok: '@plaqbabyyungin' }, style: {} },
  ],
};

export async function GET() {
  return NextResponse.json({ page: pageData });
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    pageData = body;
    return NextResponse.json({ success: true, page: pageData });
  } catch {
    return NextResponse.json({ error: 'Failed to save' }, { status: 400 });
  }
}