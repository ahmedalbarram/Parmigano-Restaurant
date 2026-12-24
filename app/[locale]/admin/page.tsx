import { redirect } from "next/navigation";
import { copy, readLocale, type PageProps } from "@/lib/locale";
import {
  createSupabaseServerClient,
  getAuthenticatedStaff,
} from "@/lib/supabase/server";
import {
  AdminDashboard,
  type AdminCategory,
  type AdminCounts,
  type AdminMedia,
  type AdminOrder,
  type AdminProduct,
  type AdminReservation,
  type AdminMessage,
  type AdminReview,
  type AdminSettings,
  type AdminUser,
} from "@/components/AdminDashboard";
import type { BestSellerRow } from "@/components/BestSellersCard";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return {
    title: "Admin | Parmejano",
    robots: { index: false, follow: false },
  };
}

export default async function AdminPage({ params }: PageProps) {
  const locale = await readLocale(params);
  const { root } = copy(locale);
  const { staff } = await getAuthenticatedStaff();
  if (!staff || staff.role !== "admin") redirect(`${root}/admin/login`);

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect(`${root}/admin/login`);

  const head = { count: "exact", head: true } as const;
  const [orders, resv, prods, msgs, users, media, cats, tops, hours, bestSellersRes, reviewsRes, restInfoRes] =
    await Promise.all([
      supabase
        .from("orders")
        .select(
          "id, order_token, status, method, note, payment_method, subtotal_piastres, fee_piastres, total_piastres, items, cancel_reason, created_at, updated_at",
        )
        .order("created_at", { ascending: false })
        .limit(300),
      supabase
        .from("reservations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(300),
      supabase
        .from("products")
        .select(
          "slug, category_slug, name_en, name_ar, ingredients_en, ingredients_ar, reference_price_piastres, confirmed_price_piastres, notes, is_available, published, featured",
        )
        .order("category_slug")
        .order("name_en"),
      supabase
        .from("contact_messages")
        .select("id, name, phone, message, created_at")
        .order("created_at", { ascending: false })
        .limit(300),
      supabase.rpc("admin_list_users"),
      supabase
        .from("media_assets")
        .select(
          "id, kind, src, poster, title_en, title_ar, caption_en, caption_ar, category, sort_order, is_published",
        )
        .order("sort_order"),
      supabase
        .from("categories")
        .select("slug, name_ar, name_en, sort_order")
        .order("sort_order"),
      supabase.from("toppings").select("id", head),
      supabase
        .from("opening_hours")
        .select(
          "id, reported_open, reported_close, reported_label_ar, reported_label_en, alternate_note_ar, alternate_note_en",
        )
        .limit(1),
      supabase.rpc("get_best_sellers", { p_limit: 10 }),
      supabase
        .from("order_reviews")
        .select("id, order_token, rating, comment, guest_name, is_published, created_at")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("restaurant_info")
        .select("data")
        .eq("id", "parmejano")
        .maybeSingle(),
    ]);

  const categoryList = (cats.data as AdminCategory[] | null) ?? [];
  const hRow = (hours.data?.[0] as Record<string, string | null> | undefined) ?? {};
  const rData = (restInfoRes.data?.data as Record<string, unknown> | undefined) ?? {};
  const rLoc = (rData.location as Record<string, string> | undefined) ?? {};
  const rContact = (rData.contact as Record<string, string> | undefined) ?? {};
  const rDel = (rData.deliverySettings as Record<string, unknown> | undefined) ?? {};

  const initialSettings: AdminSettings = {
    reportedOpen: String(hRow.reported_open ?? "13:00"),
    reportedClose: String(hRow.reported_close ?? "01:00"),
    reportedLabelAr: String(hRow.reported_label_ar ?? "يومياً من 1:00 ظهراً حتى 1:00 صباحاً"),
    reportedLabelEn: String(hRow.reported_label_en ?? "Daily, 1:00 PM–1:00 AM"),
    alternateNoteAr: String(hRow.alternate_note_ar ?? ""),
    alternateNoteEn: String(hRow.alternate_note_en ?? ""),
    zoneAFeeEgp: Number(rDel.zoneAFeeEgp ?? 25),
    zoneBFeeEgp: Number(rDel.zoneBFeeEgp ?? 40),
    zoneALabelAr: String(rDel.zoneALabelAr ?? "منطقة أ (كفر عبده والمناطق القريبة)"),
    zoneALabelEn: String(rDel.zoneALabelEn ?? "Zone A (Kafr Abdo & nearby)"),
    zoneBLabelAr: String(rDel.zoneBLabelAr ?? "منطقة ب (باقي أحياء الإسكندرية)"),
    zoneBLabelEn: String(rDel.zoneBLabelEn ?? "Zone B (Wider Alexandria)"),
    deliveryEnabled: rDel.deliveryEnabled !== false,
    pickupEnabled: rDel.pickupEnabled !== false,
    phoneLocal: String(rContact.phoneLocal ?? "01016256336"),
    address: String(rLoc.address ?? "كفر عبده، الإسكندرية"),
  };

  const counts: AdminCounts = {
    categories: categoryList.length,
    toppings: tops.count ?? 0,
    openingHours: hours.data?.length ?? 0,
  };

  return (
    <AdminDashboard
      locale={locale}
      root={root}
      admin={{ name: staff.full_name, email: staff.email }}
      initialOrders={(orders.data as AdminOrder[] | null) ?? []}
      initialReservations={(resv.data as AdminReservation[] | null) ?? []}
      initialProducts={(prods.data as AdminProduct[] | null) ?? []}
      initialMessages={(msgs.data as AdminMessage[] | null) ?? []}
      initialUsers={(users.data as AdminUser[] | null) ?? []}
      initialMedia={(media.data as AdminMedia[] | null) ?? []}
      categories={categoryList}
      counts={counts}
      initialBestSellers={(bestSellersRes.data as BestSellerRow[] | null) ?? []}
      initialReviews={(reviewsRes.data as AdminReview[] | null) ?? []}
      initialSettings={initialSettings}
    />
  );
}
