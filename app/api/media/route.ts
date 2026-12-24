import { NextResponse } from "next/server";
import { fetchMediaAssetsFromDb } from "@/lib/supabase-repo";

export async function GET() {
  const { source, videos, photos } = await fetchMediaAssetsFromDb();
  return NextResponse.json({
    source,
    videoCount: videos.length,
    photoCount: photos.length,
    videos,
    photos,
  });
}
