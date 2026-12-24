import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createSupabaseServerClient,
  getAuthenticatedStaff,
} from "@/lib/supabase/server";
import {
  cancelReasons,
  canTransition,
  orderStatuses,
  type OrderStatus,
} from "@/lib/staff-demo";
import { quote, type Method } from "@/lib/cart";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("order_status"),
    orderToken: z.uuidv4(),
    nextStatus: z.enum(orderStatuses),
    cancelReason: z.enum(cancelReasons).optional(),
  }),
  z.object({
    action: z.literal("create_sample_order"),
  }),
  z.object({
    action: z.literal("reservation_status"),
    id: z.uuid(),
    status: z.enum(["pending", "confirmed", "cancelled"]),
  }),
  z.object({
    action: z.literal("toggle_product"),
    slug: z.string().trim().min(1).max(120),
    isAvailable: z.boolean(),
  }),
  z.object({
    action: z.literal("update_product_price"),
    slug: z.string().trim().min(1).max(120),
    priceEgp: z.number().int().min(5).max(5000),
  }),
  z.object({
    action: z.literal("review_toggle"),
    id: z.uuid(),
    isPublished: z.boolean(),
  }),
]);

export async function POST(req: Request) {
  const { staff } = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized staff session." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = actionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid action payload.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const payload = parsed.data;

  if (payload.action === "order_status") {
    const { data: current, error: fetchErr } = await supabase
      .from("orders")
      .select("status, method")
      .eq("order_token", payload.orderToken)
      .maybeSingle();

    if (fetchErr || !current) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const curStatus = current.status as OrderStatus;
    const curMethod = (
      current.method === "zoneA" || current.method === "zoneB"
        ? current.method
        : "pickup"
    ) as Method;

    if (!canTransition(curStatus, payload.nextStatus, curMethod)) {
      return NextResponse.json(
        { error: "Invalid order status transition." },
        { status: 422 },
      );
    }

    const { data: updated, error: updErr } = await supabase
      .from("orders")
      .update({
        status: payload.nextStatus,
        cancel_reason:
          payload.nextStatus === "cancelled"
            ? (payload.cancelReason ?? "customer_request")
            : null,
        updated_at: new Date().toISOString(),
      })
      .eq("order_token", payload.orderToken)
      .select(
        "id, order_token, status, method, note, payment_method, subtotal_piastres, fee_piastres, total_piastres, items, cancel_reason, created_at, updated_at",
      )
      .single();

    if (updErr || !updated) {
      return NextResponse.json(
        { error: "Failed to update order status." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true, order: updated });
  }

  if (payload.action === "create_sample_order") {
    if (staff.role === "kitchen") {
      return NextResponse.json(
        { error: "Kitchen role cannot create test orders." },
        { status: 403 },
      );
    }
    const sampleLines = [
      {
        id: "parmejano" as const,
        slug: "margherita",
        size: null,
        extras: ["extra-cheese"],
        quantity: 2,
      },
      {
        id: "parmejano" as const,
        slug: "cappuccino",
        size: null,
        extras: [],
        quantity: 1,
      },
    ];
    const token = crypto.randomUUID();
    const priced = quote(sampleLines, "zoneA");

    const { data: inserted, error: insErr } = await supabase
      .from("orders")
      .insert({
        order_token: token,
        status: "new",
        method: "zoneA",
        note: "slice",
        payment_method: "cash",
        subtotal_piastres: priced.subtotal,
        fee_piastres: priced.fee,
        total_piastres: priced.total,
        items: sampleLines,
      })
      .select(
        "id, order_token, status, method, note, payment_method, subtotal_piastres, fee_piastres, total_piastres, items, cancel_reason, created_at, updated_at",
      )
      .single();

    if (insErr || !inserted) {
      return NextResponse.json(
        { error: "Failed to create sample order." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true, order: inserted }, { status: 201 });
  }

  if (payload.action === "reservation_status") {
    const { data: updated, error: updErr } = await supabase
      .from("reservations")
      .update({ status: payload.status })
      .eq("id", payload.id)
      .select(
        "id, reference_code, guest_name, guest_phone, party_size, seating, occasion, reservation_date, reservation_time, notes, status, created_at",
      )
      .single();

    if (updErr || !updated) {
      return NextResponse.json(
        { error: "Failed to update reservation." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true, reservation: updated });
  }

  if (payload.action === "toggle_product") {
    const { data: updated, error: updErr } = await supabase
      .from("products")
      .update({
        is_available: payload.isAvailable,
        updated_at: new Date().toISOString(),
      })
      .eq("slug", payload.slug)
      .select(
        "slug, category_slug, name_en, name_ar, reference_price_piastres, confirmed_price_piastres, is_available, featured",
      )
      .single();

    if (updErr || !updated) {
      return NextResponse.json(
        { error: "Failed to toggle product availability." },
        { status: 500 },
      );
    }

    revalidatePath("/ar/menu");
    revalidatePath("/en/menu");

    return NextResponse.json({ ok: true, product: updated });
  }

  if (payload.action === "update_product_price") {
    if (staff.role === "kitchen") {
      return NextResponse.json(
        { error: "Only owner or manager roles can modify menu prices." },
        { status: 403 },
      );
    }

    const piastres = payload.priceEgp * 100;
    const { data: updated, error: updErr } = await supabase
      .from("products")
      .update({
        confirmed_price_piastres: piastres,
        reference_price_piastres: piastres,
        updated_at: new Date().toISOString(),
      })
      .eq("slug", payload.slug)
      .select(
        "slug, category_slug, name_en, name_ar, reference_price_piastres, confirmed_price_piastres, is_available, featured",
      )
      .single();

    if (updErr || !updated) {
      return NextResponse.json(
        { error: "Failed to update product price." },
        { status: 500 },
      );
    }

    revalidatePath("/ar/menu");
    revalidatePath("/en/menu");

    return NextResponse.json({ ok: true, product: updated });
  }

  if (payload.action === "review_toggle") {
    if (staff.role === "kitchen") {
      return NextResponse.json(
        { error: "Only owner/manager/admin can moderate reviews." },
        { status: 403 },
      );
    }
    const { data: updated, error: updErr } = await supabase
      .from("order_reviews")
      .update({ is_published: payload.isPublished })
      .eq("id", payload.id)
      .select("id, order_token, rating, comment, guest_name, is_published, created_at")
      .single();

    if (updErr || !updated) {
      return NextResponse.json(
        { error: "Failed to update review visibility." },
        { status: 500 },
      );
    }
    revalidatePath("/ar");
    revalidatePath("/en");
    return NextResponse.json({ ok: true, review: updated });
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}
