import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { getSupabaseClient } from "@/lib/supabase";

const reviewSchema = z.object({
  orderToken: z.uuidv4(),
  rating: z.number().int().min(1).max(5),
  guestName: z.string().trim().min(1).max(80).optional(),
  comment: z.string().trim().max(400).optional(),
});

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");

  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ reviews: [], source: "fixture" });
  }

  if (token && z.uuidv4().safeParse(token).success) {
    const { data } = await supabase
      .from("order_reviews")
      .select("id, order_token, rating, comment, guest_name, created_at")
      .eq("order_token", token)
      .maybeSingle();
    return NextResponse.json(
      { review: data ?? null, source: "supabase" },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const { data } = await supabase
    .from("order_reviews")
    .select("id, rating, comment, guest_name, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(12);

  return NextResponse.json(
    { reviews: data ?? [], source: "supabase" },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review payload." },
      { status: 400 },
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json(
      { error: "Database not configured." },
      { status: 503 },
    );
  }

  // Scoped client with x-order-token header so RLS confirms order ownership
  const scoped = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "x-order-token": parsed.data.orderToken } },
  });

  const { data: orderRow, error: orderErr } = await scoped
    .from("orders")
    .select("order_token, status")
    .eq("order_token", parsed.data.orderToken)
    .maybeSingle();

  if (orderErr || !orderRow) {
    return NextResponse.json(
      { error: "Order not found for review." },
      { status: 404 },
    );
  }

  const { data: inserted, error: insErr } = await scoped
    .from("order_reviews")
    .insert({
      order_token: parsed.data.orderToken,
      rating: parsed.data.rating,
      guest_name: parsed.data.guestName?.trim() || "ضيف بارميجانو",
      comment: parsed.data.comment?.trim() || null,
      is_published: true,
    })
    .select("id, order_token, rating, comment, guest_name, created_at")
    .single();

  if (insErr) {
    if (insErr.code === "23505") {
      return NextResponse.json(
        { error: "This order has already been reviewed." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: insErr.message || "Failed to save review." },
      { status: 500 },
    );
  }

  revalidatePath("/ar");
  revalidatePath("/en");

  return NextResponse.json({ ok: true, review: inserted }, { status: 201 });
}
