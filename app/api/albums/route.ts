import { NextResponse } from 'next/server';

// In-memory storage (in production, use DynamoDB)
let albums: any[] = [
  { id: '1', title: 'Young N***a Reload', year: 2019, type: 'album', cover: '/images/album-kamrein.jpg', spotifyUrl: '', appleMusicUrl: '', trackCount: 12, description: '' },
  { id: '2', title: 'Let Me Go Home', year: 2020, type: 'album', cover: '/images/album-let-me-go-home.jpg', spotifyUrl: '', appleMusicUrl: '', trackCount: 14, description: '' },
  { id: '3', title: 'Alone EP', year: 2021, type: 'ep', cover: '/images/album-alone-ep.jpg', spotifyUrl: '', appleMusicUrl: '', trackCount: 5, description: '' },
  { id: '4', title: 'Trentmode', year: 2021, type: 'album', cover: '/images/album-trentmode.jpg', spotifyUrl: '', appleMusicUrl: '', trackCount: 15, description: '' },
  { id: '5', title: 'DOY', year: 2023, type: 'album', cover: '/images/album-doy.jpg', spotifyUrl: '', appleMusicUrl: '', trackCount: 16, description: '' },
  { id: '6', title: 'Down in the Dumps', year: 2023, type: 'album', cover: '/images/album-doy.jpg', spotifyUrl: '', appleMusicUrl: '', trackCount: 13, description: '' },
  { id: '7', title: 'KAM', year: 2024, type: 'album', cover: '/images/album-kam.jpg', spotifyUrl: '', appleMusicUrl: '', trackCount: 17, description: '' },
  { id: '8', title: 'KAMREIN', year: 2025, type: 'album', cover: '/images/album-kamrein.jpg', spotifyUrl: '', appleMusicUrl: '', trackCount: 18, description: '' },
  { id: '9', title: 'Retaliation', year: 2025, type: 'album', cover: '/images/album-retaliation.jpg', spotifyUrl: '', appleMusicUrl: '', trackCount: 14, description: '' },
];

export async function GET() {
  return NextResponse.json({ albums });
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    albums = body.albums || [];
    return NextResponse.json({ success: true, count: albums.length });
  } catch {
    return NextResponse.json({ error: 'Failed to update albums' }, { status: 400 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, title, year, type, cover, spotifyUrl, appleMusicUrl, trackCount, description } = body;
    
    if (id) {
      // Update existing album
      const index = albums.findIndex(a => a.id === id);
      if (index >= 0) {
        albums[index] = { ...albums[index], title, year, type, cover, spotifyUrl, appleMusicUrl, trackCount, description };
        return NextResponse.json({ success: true, album: albums[index] });
      }
    }
    
    // Create new album
    const newAlbum = { 
      id: String(Date.now()), 
      title, year, type, cover, 
      spotifyUrl: spotifyUrl || '', 
      appleMusicUrl: appleMusicUrl || '', 
      trackCount: trackCount || 0, 
      description: description || '' 
    };
    albums.push(newAlbum);
    return NextResponse.json({ success: true, album: newAlbum }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to save album' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (id) {
      albums = albums.filter(a => a.id !== id);
      return NextResponse.json({ success: true });
    }
    
    return NextResponse.json({ error: 'Album ID required' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Failed to delete album' }, { status: 400 });
  }
}
