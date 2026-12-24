import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createSupabaseServerClient,
  getAuthenticatedStaff,
} from "@/lib/supabase/server";
import { cancelReasons, orderStatuses } from "@/lib/staff-demo";

const roles = ["admin", "owner", "manager", "kitchen"] as const;

const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("order_status"),
    orderToken: z.uuid(),
    status: z.enum(orderStatuses),
    cancelReason: z.enum(cancelReasons).optional(),
  }),
  z.object({ action: z.literal("order_delete"), orderToken: z.uuid() }),
  z.object({
    action: z.literal("reservation_status"),
    id: z.uuid(),
    status: z.enum(["pending", "confirmed", "cancelled"]),
  }),
  z.object({ action: z.literal("reservation_delete"), id: z.uuid() }),
  z.object({ action: z.literal("message_delete"), id: z.uuid() }),

  // Products CRUD
  z.object({
    action: z.literal("product_create"),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, or dashes"),
    categorySlug: z.string().trim().min(1).max(80),
    nameAr: z.string().trim().min(1).max(160),
    nameEn: z.string().trim().min(1).max(160),
    priceEgp: z.number().int().min(1).max(10000),
    ingredientsAr: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
    ingredientsEn: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
    notes: z.string().trim().max(400).nullable().optional(),
    isAvailable: z.boolean().default(true),
    published: z.boolean().default(true),
    featured: z.boolean().default(false),
  }),
  z.object({
    action: z.literal("product_update"),
    slug: z.string().trim().min(1).max(120),
    categorySlug: z.string().trim().min(1).max(80).optional(),
    nameAr: z.string().trim().min(1).max(160).optional(),
    nameEn: z.string().trim().min(1).max(160).optional(),
    priceEgp: z.number().int().min(1).max(10000).optional(),
    ingredientsAr: z.array(z.string().trim().min(1).max(80)).max(30).optional(),
    ingredientsEn: z.array(z.string().trim().min(1).max(80)).max(30).optional(),
    notes: z.string().trim().max(400).nullable().optional(),
    isAvailable: z.boolean().optional(),
    published: z.boolean().optional(),
    featured: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("product_delete"),
    slug: z.string().trim().min(1).max(120),
  }),

  // Media CRUD
  z.object({
    action: z.literal("media_create"),
    id: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .regex(/^[a-z0-9-_]+$/, "ID must use lowercase letters, numbers, - or _"),
    kind: z.enum(["photo", "video"]),
    src: z.string().trim().min(1).max(500),
    poster: z.string().trim().max(500).nullable().optional(),
    titleAr: z.string().trim().min(1).max(160),
    titleEn: z.string().trim().min(1).max(160),
    captionAr: z.string().trim().max(300).nullable().optional(),
    captionEn: z.string().trim().max(300).nullable().optional(),
    category: z.enum(["featured", "atmosphere", "details", "reel"]).default("featured"),
    sortOrder: z.number().int().min(0).max(9999).default(100),
    isPublished: z.boolean().default(true),
  }),
  z.object({
    action: z.literal("media_update"),
    id: z.string().trim().min(1).max(100),
    kind: z.enum(["photo", "video"]).optional(),
    src: z.string().trim().min(1).max(500).optional(),
    poster: z.string().trim().max(500).nullable().optional(),
    titleAr: z.string().trim().min(1).max(160).optional(),
    titleEn: z.string().trim().min(1).max(160).optional(),
    captionAr: z.string().trim().max(300).nullable().optional(),
    captionEn: z.string().trim().max(300).nullable().optional(),
    category: z.enum(["featured", "atmosphere", "details", "reel"]).optional(),
    sortOrder: z.number().int().min(0).max(9999).optional(),
    isPublished: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("media_delete"),
    id: z.string().trim().min(1).max(100),
  }),

  // Staff / Users CRUD
  z.object({
    action: z.literal("staff_set"),
    userId: z.uuid(),
    role: z.enum(roles),
    active: z.boolean(),
    fullName: z.string().trim().min(2).max(80).optional(),
  }),
  z.object({
    action: z.literal("staff_create"),
    email: z.string().trim().email().max(160),
    password: z.string().min(8).max(120),
    fullName: z.string().trim().min(2).max(80),
    role: z.enum(roles),
    active: z.boolean().default(true),
  }),
  z.object({
    action: z.literal("staff_update"),
    userId: z.uuid(),
    email: z.string().trim().email().max(160),
    fullName: z.string().trim().min(2).max(80),
    role: z.enum(roles),
    active: z.boolean(),
    newPassword: z.string().max(120).optional(),
  }),
  z.object({
    action: z.literal("staff_delete"),
    userId: z.uuid(),
  }),

  // Reviews CRUD
  z.object({
    action: z.literal("review_toggle"),
    id: z.uuid(),
    isPublished: z.boolean(),
  }),
  z.object({
    action: z.literal("review_delete"),
    id: z.uuid(),
  }),

  // Restaurant Settings & Opening Hours
  z.object({
    action: z.literal("settings_update"),
    reportedOpen: z.string().trim().min(3).max(10),
    reportedClose: z.string().trim().min(3).max(10),
    reportedLabelAr: z.string().trim().min(2).max(160),
    reportedLabelEn: z.string().trim().min(2).max(160),
    alternateNoteAr: z.string().trim().max(300).optional(),
    alternateNoteEn: z.string().trim().max(300).optional(),
    zoneAFeeEgp: z.number().int().min(0).max(1000),
    zoneBFeeEgp: z.number().int().min(0).max(1000),
    zoneALabelAr: z.string().trim().min(2).max(120),
    zoneALabelEn: z.string().trim().min(2).max(120),
    zoneBLabelAr: z.string().trim().min(2).max(120),
    zoneBLabelEn: z.string().trim().min(2).max(120),
    deliveryEnabled: z.boolean(),
    pickupEnabled: z.boolean(),
    phoneLocal: z.string().trim().min(7).max(25),
    address: z.string().trim().min(4).max(200),
  }),
]);

const ORDER_COLS =
  "id, order_token, status, method, note, payment_method, subtotal_piastres, fee_piastres, total_piastres, items, cancel_reason, created_at, updated_at";
const PRODUCT_COLS =
  "slug, category_slug, name_en, name_ar, ingredients_en, ingredients_ar, reference_price_piastres, confirmed_price_piastres, notes, is_available, published, featured";
const MEDIA_COLS =
  "id, kind, src, poster, title_en, title_ar, caption_en, caption_ar, category, sort_order, is_published";

function revalidatePublicMenu() {
  revalidatePath("/ar/menu");
  revalidatePath("/en/menu");
}

function revalidatePublicMedia() {
  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/ar/about");
  revalidatePath("/en/about");
  revalidatePath("/ar/contact");
  revalidatePath("/en/contact");
  revalidatePath("/ar/reservations");
  revalidatePath("/en/reservations");
}

export async function POST(req: Request) {
  const { staff } = await getAuthenticatedStaff();
  if (!staff || staff.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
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
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid payload.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }
  const p = parsed.data;
  const fail = (msg: string, status = 500) =>
    NextResponse.json({ error: msg }, { status });

  switch (p.action) {
    case "order_status": {
      const { data, error } = await supabase
        .from("orders")
        .update({
          status: p.status,
          cancel_reason:
            p.status === "cancelled" ? (p.cancelReason ?? "customer_request") : null,
          updated_at: new Date().toISOString(),
        })
        .eq("order_token", p.orderToken)
        .select(ORDER_COLS)
        .maybeSingle();
      if (error || !data) return fail("Failed to update order.");
      return NextResponse.json({ ok: true, order: data });
    }
    case "order_delete": {
      const { data, error } = await supabase
        .from("orders")
        .delete()
        .eq("order_token", p.orderToken)
        .select("order_token");
      if (error || !data?.length) return fail("Failed to delete order.");
      return NextResponse.json({ ok: true });
    }
    case "reservation_status": {
      const { data, error } = await supabase
        .from("reservations")
        .update({ status: p.status })
        .eq("id", p.id)
        .select("*")
        .maybeSingle();
      if (error || !data) return fail("Failed to update reservation.");
      return NextResponse.json({ ok: true, reservation: data });
    }
    case "reservation_delete": {
      const { data, error } = await supabase
        .from("reservations")
        .delete()
        .eq("id", p.id)
        .select("id");
      if (error || !data?.length) return fail("Failed to delete reservation.");
      return NextResponse.json({ ok: true });
    }
    case "message_delete": {
      const { data, error } = await supabase
        .from("contact_messages")
        .delete()
        .eq("id", p.id)
        .select("id");
      if (error || !data?.length) return fail("Failed to delete message.");
      return NextResponse.json({ ok: true });
    }

    // ── PRODUCTS CRUD ──
    case "product_create": {
      const piastres = p.priceEgp * 100;
      const { data, error } = await supabase
        .from("products")
        .insert({
          slug: p.slug,
          category_slug: p.categorySlug,
          name_ar: p.nameAr,
          name_en: p.nameEn,
          ingredients_ar: p.ingredientsAr,
          ingredients_en: p.ingredientsEn,
          reference_price_piastres: piastres,
          confirmed_price_piastres: piastres,
          notes: p.notes || null,
          is_available: p.isAvailable,
          published: p.published,
          featured: p.featured,
          verification_status: "verified",
          updated_at: new Date().toISOString(),
        })
        .select(PRODUCT_COLS)
        .maybeSingle();
      if (error || !data) {
        return fail(error?.message || "Failed to create product.", error?.code === "23505" ? 409 : 500);
      }
      revalidatePublicMenu();
      return NextResponse.json({ ok: true, product: data }, { status: 201 });
    }
    case "product_update": {
      const patch: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (p.categorySlug !== undefined) patch.category_slug = p.categorySlug;
      if (p.nameAr !== undefined) patch.name_ar = p.nameAr;
      if (p.nameEn !== undefined) patch.name_en = p.nameEn;
      if (p.ingredientsAr !== undefined) patch.ingredients_ar = p.ingredientsAr;
      if (p.ingredientsEn !== undefined) patch.ingredients_en = p.ingredientsEn;
      if (p.notes !== undefined) patch.notes = p.notes || null;
      if (p.priceEgp !== undefined) {
        patch.confirmed_price_piastres = p.priceEgp * 100;
        patch.reference_price_piastres = p.priceEgp * 100;
      }
      if (p.isAvailable !== undefined) patch.is_available = p.isAvailable;
      if (p.published !== undefined) patch.published = p.published;
      if (p.featured !== undefined) patch.featured = p.featured;
      const { data, error } = await supabase
        .from("products")
        .update(patch)
        .eq("slug", p.slug)
        .select(PRODUCT_COLS)
        .maybeSingle();
      if (error || !data) return fail(error?.message || "Failed to update product.");
      revalidatePublicMenu();
      return NextResponse.json({ ok: true, product: data });
    }
    case "product_delete": {
      const { data, error } = await supabase
        .from("products")
        .delete()
        .eq("slug", p.slug)
        .select("slug");
      if (error || !data?.length) return fail(error?.message || "Failed to delete product.");
      revalidatePublicMenu();
      return NextResponse.json({ ok: true });
    }

    // ── MEDIA CRUD ──
    case "media_create": {
      const { data, error } = await supabase
        .from("media_assets")
        .insert({
          id: p.id,
          kind: p.kind,
          src: p.src,
          poster: p.poster || null,
          title_ar: p.titleAr,
          title_en: p.titleEn,
          caption_ar: p.captionAr || null,
          caption_en: p.captionEn || null,
          category: p.category,
          sort_order: p.sortOrder,
          is_published: p.isPublished,
        })
        .select(MEDIA_COLS)
        .maybeSingle();
      if (error || !data) {
        return fail(error?.message || "Failed to create media asset.", error?.code === "23505" ? 409 : 500);
      }
      revalidatePublicMedia();
      return NextResponse.json({ ok: true, media: data }, { status: 201 });
    }
    case "media_update": {
      const patch: Record<string, unknown> = {};
      if (p.kind !== undefined) patch.kind = p.kind;
      if (p.src !== undefined) patch.src = p.src;
      if (p.poster !== undefined) patch.poster = p.poster || null;
      if (p.titleAr !== undefined) patch.title_ar = p.titleAr;
      if (p.titleEn !== undefined) patch.title_en = p.titleEn;
      if (p.captionAr !== undefined) patch.caption_ar = p.captionAr || null;
      if (p.captionEn !== undefined) patch.caption_en = p.captionEn || null;
      if (p.category !== undefined) patch.category = p.category;
      if (p.sortOrder !== undefined) patch.sort_order = p.sortOrder;
      if (p.isPublished !== undefined) patch.is_published = p.isPublished;
      const { data, error } = await supabase
        .from("media_assets")
        .update(patch)
        .eq("id", p.id)
        .select(MEDIA_COLS)
        .maybeSingle();
      if (error || !data) return fail(error?.message || "Failed to update media asset.");
      revalidatePublicMedia();
      return NextResponse.json({ ok: true, media: data });
    }
    case "media_delete": {
      const { data, error } = await supabase
        .from("media_assets")
        .delete()
        .eq("id", p.id)
        .select("id");
      if (error || !data?.length) return fail(error?.message || "Failed to delete media asset.");
      revalidatePublicMedia();
      return NextResponse.json({ ok: true });
    }

    // ── STAFF / USERS CRUD ──
    case "staff_set": {
      const { error } = await supabase.rpc("admin_set_staff", {
        p_user_id: p.userId,
        p_role: p.role,
        p_active: p.active,
        p_full_name: p.fullName ?? null,
      });
      if (error) return fail(error.message || "Failed to update staff.", 400);
      return NextResponse.json({ ok: true });
    }
    case "staff_create": {
      const { data, error } = await supabase.rpc("admin_create_staff", {
        p_email: p.email,
        p_password: p.password,
        p_full_name: p.fullName,
        p_role: p.role,
        p_active: p.active,
      });
      if (error) return fail(error.message || "Failed to create staff user.", 400);
      const { data: usersList } = await supabase.rpc("admin_list_users");
      return NextResponse.json(
        { ok: true, userId: data, users: usersList ?? undefined },
        { status: 201 },
      );
    }
    case "staff_update": {
      const { error } = await supabase.rpc("admin_update_staff", {
        p_user_id: p.userId,
        p_email: p.email,
        p_full_name: p.fullName,
        p_role: p.role,
        p_active: p.active,
        p_new_password: p.newPassword?.trim() || null,
      });
      if (error) return fail(error.message || "Failed to update staff user.", 400);
      const { data: usersList } = await supabase.rpc("admin_list_users");
      return NextResponse.json({ ok: true, users: usersList ?? undefined });
    }
    case "staff_delete": {
      const { error } = await supabase.rpc("admin_delete_user", {
        p_user_id: p.userId,
      });
      if (error) return fail(error.message || "Failed to delete user.", 400);
      return NextResponse.json({ ok: true });
    }

    // ── REVIEWS CRUD ──
    case "review_toggle": {
      const { data, error } = await supabase
        .from("order_reviews")
        .update({ is_published: p.isPublished })
        .eq("id", p.id)
        .select("id, order_token, rating, comment, guest_name, is_published, created_at")
        .maybeSingle();
      if (error || !data) return fail("Failed to update review.");
      revalidatePath("/ar");
      revalidatePath("/en");
      return NextResponse.json({ ok: true, review: data });
    }
    case "review_delete": {
      const { data, error } = await supabase
        .from("order_reviews")
        .delete()
        .eq("id", p.id)
        .select("id");
      if (error || !data?.length) return fail("Failed to delete review.");
      revalidatePath("/ar");
      revalidatePath("/en");
      return NextResponse.json({ ok: true });
    }

    // ── RESTAURANT SETTINGS ──
    case "settings_update": {
      const { error: hoursErr } = await supabase
        .from("opening_hours")
        .update({
          reported_open: p.reportedOpen,
          reported_close: p.reportedClose,
          reported_label_ar: p.reportedLabelAr,
          reported_label_en: p.reportedLabelEn,
          alternate_note_ar: p.alternateNoteAr ?? "",
          alternate_note_en: p.alternateNoteEn ?? "",
        })
        .eq("id", "opening-hours");

      if (hoursErr) return fail(hoursErr.message || "Failed to update opening hours.");

      const { data: currentInfo, error: fetchErr } = await supabase
        .from("restaurant_info")
        .select("data")
        .eq("id", "parmejano")
        .single();

      if (fetchErr || !currentInfo?.data) {
        return fail("Failed to read restaurant info.");
      }

      const prevData = currentInfo.data as Record<string, unknown>;
      const prevLocation = (prevData.location as Record<string, unknown> | undefined) ?? {};
      const prevContact = (prevData.contact as Record<string, unknown> | undefined) ?? {};

      const nextData = {
        ...prevData,
        location: { ...prevLocation, address: p.address },
        contact: {
          ...prevContact,
          phoneLocal: p.phoneLocal,
          phoneHref: `tel:+20${p.phoneLocal.replace(/^0/, "")}`,
        },
        deliverySettings: {
          zoneAFeeEgp: p.zoneAFeeEgp,
          zoneBFeeEgp: p.zoneBFeeEgp,
          zoneALabelAr: p.zoneALabelAr,
          zoneALabelEn: p.zoneALabelEn,
          zoneBLabelAr: p.zoneBLabelAr,
          zoneBLabelEn: p.zoneBLabelEn,
          deliveryEnabled: p.deliveryEnabled,
          pickupEnabled: p.pickupEnabled,
        },
      };

      const { error: saveErr } = await supabase
        .from("restaurant_info")
        .update({ data: nextData })
        .eq("id", "parmejano");

      if (saveErr) return fail(saveErr.message || "Failed to update restaurant settings.");

      revalidatePath("/ar");
      revalidatePath("/en");
      revalidatePath("/ar/contact");
      revalidatePath("/en/contact");
      revalidatePath("/ar/reservations");
      revalidatePath("/en/reservations");
      revalidatePath("/ar/faq");
      revalidatePath("/en/faq");

      return NextResponse.json({ ok: true });
    }
  }
}
