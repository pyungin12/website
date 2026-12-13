import { NextResponse } from "next/server";
import { getSignedDownloadUrl } from "@/lib/s3";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const { key } = await params;
    const url = await getSignedDownloadUrl(decodeURIComponent(key), 3600);
    return NextResponse.json({ url });
  } catch (error) {
    console.error("Error generating download URL:", error);
    return NextResponse.json(
      { error: "Failed to generate download URL" },
      { status: 500 }
    );
  }
}