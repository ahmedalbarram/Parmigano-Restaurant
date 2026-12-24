import { NextRequest, NextResponse } from "next/server";
import { fetchToppingsFromDb } from "@/lib/supabase-repo";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category")?.trim().toLowerCase() ?? "";
  const { source, toppings } = await fetchToppingsFromDb();
  const filtered = category
    ? toppings.filter((t) => t.compatibleCategories.includes(category))
    : toppings;
  return NextResponse.json({
    source,
    count: filtered.length,
    currency: "EGP",
    toppings: filtered,
  });
}
