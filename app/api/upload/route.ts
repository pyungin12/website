import { NextResponse } from "next/server";
import { getSignedUploadUrl } from "@/lib/s3";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { filename, contentType } = body;
    
    if (!filename || !contentType) {
      return NextResponse.json(
        { error: "Filename and contentType are required" },
        { status: 400 }
      );
    }
    
    // Generate unique key with timestamp
    const key = `uploads/${Date.now()}-${filename}`;
    
    // Generate presigned URL (valid for 1 hour)
    const uploadUrl = await getSignedUploadUrl(key, contentType, 3600);
    
    return NextResponse.json({
      uploadUrl,
      key,
      bucket: "yungin-bio-assets",
      region: "us-east-1",
    });
  } catch (error) {
    console.error("Error generating upload URL:", error);
    return NextResponse.json(
      { error: "Failed to generate upload URL" },
      { status: 500 }
    );
  }
}