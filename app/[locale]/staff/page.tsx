import { redirect } from "next/navigation";
import { copy, readLocale, type PageProps } from "@/lib/locale";
import {
  createSupabaseServerClient,
  getAuthenticatedStaff,
} from "@/lib/supabase/server";
import {
  StaffBoard,
  type DbContactRow,
  type DbOrderRow,
  type DbProductRow,
  type DbReservationRow,
  type DbReviewRow,
} from "@/components/StaffBoard";
import type { BestSellerRow } from "@/components/BestSellersCard";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps) {
  const locale = await readLocale(params);
  const dict = locale === "ar" ? ar : en;
  return {
    title: `${dict.staff.title} | ${dict.brand}`,
    description: dict.staff.subtitle,
    robots: { index: false, follow: false },
  };
}

export default async function StaffPage({ params }: PageProps) {
  const locale = await readLocale(params);
  const dict = locale === "ar" ? ar : en;
  const { root } = copy(locale);

  const { staff } = await getAuthenticatedStaff();
  if (!staff) {
    redirect(`${root}/staff/login`);
  }

  const supabase = await createSupabaseServerClient();

  let initialOrders: DbOrderRow[] = [];
  let initialReservations: DbReservationRow[] = [];
  let initialProducts: DbProductRow[] = [];
  let initialMessages: DbContactRow[] = [];
  let initialBestSellers: BestSellerRow[] = [];
  let initialReviews: DbReviewRow[] = [];

  if (supabase) {
    const [ordersRes, resvRes, prodRes, msgRes, bestSellersRes, reviewsRes] = await Promise.all([
      supabase
        .from("orders")
        .select(
          "id, order_token, status, method, note, payment_method, subtotal_piastres, fee_piastres, total_piastres, items, cancel_reason, created_at, updated_at",
        )
        .order("created_at", { ascending: false })
        .limit(60),
      supabase
        .from("reservations")
        .select(
          "id, reference_code, guest_name, guest_phone, party_size, seating, occasion, reservation_date, reservation_time, notes, status, created_at",
        )
        .order("created_at", { ascending: false })
        .limit(60),
      supabase
        .from("products")
        .select(
          "slug, category_slug, name_en, name_ar, reference_price_piastres, confirmed_price_piastres, is_available, featured",
        )
        .eq("published", true)
        .order("category_slug", { ascending: true })
        .order("name_en", { ascending: true }),
      staff.role === "kitchen"
        ? Promise.resolve({ data: [] as DbContactRow[] })
        : supabase
            .from("contact_messages")
            .select("id, name, phone, message, created_at")
            .order("created_at", { ascending: false })
            .limit(40),
      staff.role === "kitchen"
        ? Promise.resolve({ data: [] as BestSellerRow[] })
        : supabase.rpc("get_best_sellers", { p_limit: 10 }),
      staff.role === "kitchen"
        ? Promise.resolve({ data: [] as DbReviewRow[] })
        : supabase
            .from("order_reviews")
            .select("id, order_token, rating, comment, guest_name, is_published, created_at")
            .order("created_at", { ascending: false })
            .limit(80),
    ]);

    initialOrders = (ordersRes.data as DbOrderRow[] | null) ?? [];
    initialReservations = (resvRes.data as DbReservationRow[] | null) ?? [];
    initialProducts = (prodRes.data as DbProductRow[] | null) ?? [];
    initialMessages = (msgRes.data as DbContactRow[] | null) ?? [];
    initialBestSellers = (bestSellersRes.data as BestSellerRow[] | null) ?? [];
    initialReviews = (reviewsRes.data as DbReviewRow[] | null) ?? [];
  }

  return (
    <StaffBoard
      locale={locale}
      staff={staff}
      labels={dict.staff}
      initialOrders={initialOrders}
      initialReservations={initialReservations}
      initialProducts={initialProducts}
      initialMessages={initialMessages}
      initialBestSellers={initialBestSellers}
      initialReviews={initialReviews}
    />
  );
}
