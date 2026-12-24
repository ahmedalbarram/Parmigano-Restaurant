import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { amount, quoteAmounts, type Line } from "./cart";
import { orderAvailability, orderSchema, totalsSchema, validateOrder, type Attempt } from "./demo-order";
import { getSupabaseClient } from "./supabase";

export async function currentOrderQuote(attempt: Attempt) {
  const unavailable = orderAvailability(attempt);
  if (unavailable) return { error: unavailable } as const;
  const items = attempt.lines.filter(line => line.id === "parmejano");
  if (!items.length) return validateOrder(attempt);
  const supabase = getSupabaseClient();
  if (!supabase) return { error: "storage" } as const;
  const extras = [...new Set(items.flatMap(line => line.extras))];
  const [products, toppings] = await Promise.all([
    supabase.from("products")
      .select("slug,category_slug,confirmed_price_piastres,reference_price_piastres")
      .eq("published", true).eq("is_available", true)
      .in("slug", [...new Set(items.map(line => line.slug))]),
    extras.length
      ? supabase.from("toppings").select("id,price_piastres,compatible_categories")
          .eq("is_available", true).in("id", extras)
      : { data: [], error: null },
  ]);
  if (products.error || toppings.error) return { error: "storage" } as const;

  const amounts: number[] = [];
  for (const line of attempt.lines) {
    if (line.id !== "parmejano") {
      amounts.push(amount(line));
      continue;
    }
    const product = products.data?.find(row => row.slug === line.slug);
    const base = product?.confirmed_price_piastres ?? product?.reference_price_piastres;
    if (!product || typeof base !== "number" || !Number.isSafeInteger(base) || base < 0)
      return { error: "unavailable" } as const;
    let unit = base;
    for (const id of line.extras) {
      const topping = toppings.data?.find(row => row.id === id);
      if (!topping?.compatible_categories?.includes(product.category_slug) ||
          !Number.isSafeInteger(topping.price_piastres) || topping.price_piastres < 0)
        return { error: "unavailable" } as const;
      unit += topping.price_piastres;
    }
    amounts.push(unit * line.quantity);
  }
  const price = totalsSchema.safeParse(quoteAmounts(amounts, attempt.method));
  return price.success ? { price: price.data } : { error: "unavailable" } as const;
}

export function orderTokenClient(token: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "x-order-token": token } },
  });
}

export async function readStoredOrder(token: string) {
  const supabase = orderTokenClient(token);
  if (!supabase) return { data: null, error: true };
  return supabase.from("orders")
    .select("order_token,status,method,note,payment_method,subtotal_piastres,fee_piastres,total_piastres,items,cancel_reason,created_at,updated_at")
    .eq("order_token", token).maybeSingle();
}

export const confirmationSchema = z.strictObject({
  attempt: orderSchema,
  expected: totalsSchema.nullable(),
});

export function legacyAmounts(lines: Line[]) {
  return lines.map(line => {
    try {
      return amount(line);
    } catch {
      return 0;
    }
  });
}
