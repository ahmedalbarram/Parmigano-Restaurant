import { NextResponse } from "next/server";
import { fetchOpeningHoursFromDb } from "@/lib/supabase-repo";

export async function GET() {
  const { source, hours } = await fetchOpeningHoursFromDb();
  return NextResponse.json({ source, hours });
}
