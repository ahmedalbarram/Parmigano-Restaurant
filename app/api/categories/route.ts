import { NextResponse } from "next/server";
import { fetchCategoriesFromDb, fetchProductsFromDb } from "@/lib/supabase-repo";

export async function GET() {
  const [{ source, categories }, { products }] = await Promise.all([
    fetchCategoriesFromDb(),
    fetchProductsFromDb(),
  ]);
  const enriched = categories.map((category) => ({
    ...category,
    productCount: products.filter((item) => item.category === category.slug).length,
  }));
  return NextResponse.json({ source, categories: enriched });
}
