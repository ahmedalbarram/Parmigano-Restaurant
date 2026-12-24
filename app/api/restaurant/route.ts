import { NextResponse } from "next/server";
import { fetchRestaurantFromDb } from "@/lib/supabase-repo";

export async function GET() {
  const { source, data } = await fetchRestaurantFromDb();
  return NextResponse.json({
    source,
    ...data,
  });
}
