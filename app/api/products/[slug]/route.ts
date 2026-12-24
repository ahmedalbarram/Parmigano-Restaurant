import { NextResponse } from "next/server";
import { fetchProductsFromDb, fetchToppingsFromDb } from "@/lib/supabase-repo";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const [{ source, products }, { toppings }] = await Promise.all([
    fetchProductsFromDb(),
    fetchToppingsFromDb(),
  ]);
  const product = products.find((item) => item.slug === slug) ?? null;

  if (!product) {
    return NextResponse.json(
      { error: "Product not found or not currently published." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    source,
    product,
    compatibleToppings: toppings.filter((t) =>
      t.compatibleCategories.includes(product.category),
    ),
  });
}
