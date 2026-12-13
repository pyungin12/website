import { NextResponse } from "next/server";
import { listMedia, createMedia, getMediaByType, Media } from "@/lib/aws";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    
    let media: Media[];
    if (type) {
      media = await getMediaByType(type);
    } else {
      media = await listMedia();
    }
    
    return NextResponse.json(media);
  } catch (error) {
    console.error("Error listing media:", error);
    return NextResponse.json({ error: "Failed to list media" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, url, title, description, tags, metadata } = body;
    
    if (!type || !url || !title) {
      return NextResponse.json({ error: "Type, URL, and title are required" }, { status: 400 });
    }
    
    const media: Media = {
      mediaId: crypto.randomUUID(),
      type,
      url,
      title,
      description,
      tags: tags || [],
      uploadedAt: new Date().toISOString(),
      metadata: metadata || {},
    };
    
    await createMedia(media);
    return NextResponse.json(media, { status: 201 });
  } catch (error) {
    console.error("Error creating media:", error);
    return NextResponse.json({ error: "Failed to create media" }, { status: 500 });
  }
}