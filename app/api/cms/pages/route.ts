import { NextResponse } from 'next/server';

// In-memory page storage
let pages: any[] = [
  {
    slug: '/',
    title: 'Home',
    blocks: [
      { id: 'hero-1', type: 'hero', enabled: true, order: 0, content: { title: 'P YUNGIN', subtitle: 'Rapper | Songwriter', tagline: 'Plaquemine, Louisiana' } },
      { id: 'release-1', type: 'latest-release', enabled: true, order: 1, content: {} },
      { id: 'stats-1', type: 'streaming-stats', enabled: true, order: 2, content: {} },
      { id: 'bio-1', type: 'bio', enabled: true, order: 3, content: { name: 'P YUNGIN', location: 'Plaquemine, Louisiana', projects: '14', streams: '35M+', since: '2019' } },
      { id: 'disco-1', type: 'discography', enabled: true, order: 4, content: {} },
      { id: 'visuals-1', type: 'visuals', enabled: true, order: 5, content: {} },
      { id: 'connect-1', type: 'connect', enabled: true, order: 6, content: { instagram: '@plaqyungin', tiktok: '@plaqbabyyungin' } },
      { id: 'footer-1', type: 'footer', enabled: true, order: 7, content: {} },
    ],
    seo: {
      title: 'P YUNGIN - Official Website',
      description: 'Official website of P Yungin, rapper and songwriter from Plaquemine, Louisiana.',
    },
  },
  {
    slug: '/epk',
    title: 'EPK',
    blocks: [
      { id: 'epk-hero', type: 'hero', enabled: true, order: 0, content: { title: 'P YUNGIN', subtitle: 'Electronic Press Kit' } },
      { id: 'epk-stats', type: 'streaming-stats', enabled: true, order: 1, content: {} },
      { id: 'epk-bio', type: 'bio', enabled: true, order: 2, content: {} },
      { id: 'epk-disc', type: 'discography', enabled: true, order: 3, content: {} },
      { id: 'epk-connect', type: 'connect', enabled: true, order: 4, content: {} },
    ],
    seo: {
      title: 'P YUNGIN - EPK',
      description: 'Electronic Press Kit for P Yungin',
    },
  },
];

// Bio content storage
let bioContent = {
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

// Connect content storage
let connectContent = {
  instagram: '@plaqyungin',
  tiktok: '@plaqbabyyungin',
  twitter: '@P_Yungin',
  spotify: 'https://open.spotify.com/artist/...',
  appleMusic: 'https://music.apple.com/artist/...',
  youtube: 'https://youtube.com/@pyungin',
  email: 'booking@pyungin.com',
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.pathname;
  
  if (slug.includes('/bio')) {
    return NextResponse.json(bioContent);
  }
  if (slug.includes('/connect')) {
    return NextResponse.json(connectContent);
  }
  
  const page = pages.find(p => p.slug === url.pathname);
  return NextResponse.json({
    pages: page ? [page] : pages,
    currentPage: page,
  });
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    
    if (body.pages) {
      body.pages.forEach((page: any) => {
        const index = pages.findIndex(p => p.slug === page.slug);
        if (index >= 0) {
          pages[index] = page;
        } else {
          pages.push(page);
        }
      });
    }
    
    if (body.bio) {
      bioContent = { ...bioContent, ...body.bio };
    }
    
    if (body.connect) {
      connectContent = { ...connectContent, ...body.connect };
    }
    
    return NextResponse.json({ success: true, pages, bio: bioContent, connect: connectContent });
  } catch {
    return NextResponse.json({ error: 'Failed to update' }, { status: 400 });
  }
}