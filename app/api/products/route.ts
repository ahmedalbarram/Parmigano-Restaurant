import { NextRequest, NextResponse } from "next/server";
import { fetchProductsFromDb } from "@/lib/supabase-repo";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const category = searchParams.get("category")?.trim().toLowerCase() ?? "";
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const featuredParam = searchParams.get("featured");

  const { source, products } = await fetchProductsFromDb();
  let items = products;

  if (category) {
    items = items.filter((item) => item.category === category);
  }
  if (featuredParam === "true") {
    items = items.filter((item) => item.featured);
  }
  if (query) {
    items = items.filter((item) => {
      const haystack = [
        item.slug,
        item.nameEn,
        item.nameAr,
        ...(item.ingredientsEn ?? []),
        ...(item.ingredientsAr ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }

  return NextResponse.json({
    source,
    count: items.length,
    currency: "EGP",
    products: items,
  });
}
