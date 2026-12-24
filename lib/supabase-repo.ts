import { getSupabaseClient } from "./supabase";
import {
  getPublicSocialLinks,
  parmejanoCategories,
  parmejanoFlags,
  parmejanoHours,
  parmejanoToppings,
  publishedProducts,
  restaurant,
  type ParmejanoCategory,
  type ParmejanoProduct,
  type ParmejanoTopping,
} from "./parmejano";
import {
  PARMEJANO_PHOTOS,
  PARMEJANO_VIDEOS,
  type VenueCategory,
  type VenuePhoto,
  type VenueVideo,
} from "./parmejano-gallery";

export type DbParmejanoProduct = ParmejanoProduct & {
  isAvailable?: boolean;
};

export type DeliverySettings = {
  zoneAFeeEgp: number;
  zoneBFeeEgp: number;
  zoneALabelAr: string;
  zoneALabelEn: string;
  zoneBLabelAr: string;
  zoneBLabelEn: string;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
};

export type PublicReview = {
  id: string;
  rating: number;
  comment: string | null;
  guest_name: string;
  created_at: string;
};

type RestaurantDbPayload = typeof restaurant & {
  featureFlags?: typeof parmejanoFlags;
  deliverySettings?: DeliverySettings;
  socialLinks?: Record<
    string,
    { url: string | null; verificationStatus: string; visible: boolean }
  >;
};

export async function fetchRestaurantFromDb(): Promise<{
  source: "supabase" | "fixture";
  data: RestaurantDbPayload;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      source: "fixture",
      data: { ...restaurant, featureFlags: parmejanoFlags },
    };
  }

  const { data, error } = await supabase
    .from("restaurant_info")
    .select("data")
    .eq("id", "parmejano")
    .maybeSingle();

  if (error || !data?.data) {
    return {
      source: "fixture",
      data: { ...restaurant, featureFlags: parmejanoFlags },
    };
  }
  return {
    source: "supabase",
    data: data.data as RestaurantDbPayload,
  };
}

export function extractPublicSocialLinks(data: RestaurantDbPayload) {
  if (!data.socialLinks) return getPublicSocialLinks();
  const showUnverified =
    data.featureFlags?.showUnverifiedSocialLinks ??
    parmejanoFlags.showUnverifiedSocialLinks;
  return Object.entries(data.socialLinks)
    .filter(
      ([, info]) => info.url !== null && (info.visible || showUnverified),
    )
    .map(([key, info]) => ({
      key,
      url: info.url as string,
      status: info.verificationStatus,
    }));
}

export async function fetchCategoriesFromDb(): Promise<{
  source: "supabase" | "fixture";
  categories: ParmejanoCategory[];
}> {
  const supabase = getSupabaseClient();
  if (!supabase) return { source: "fixture", categories: parmejanoCategories };

  const { data, error } = await supabase
    .from("categories")
    .select("slug, name_en, name_ar, sort_order, group_key")
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return { source: "fixture", categories: parmejanoCategories };
  }

  return {
    source: "supabase",
    categories: data.map((row) => ({
      id: row.slug,
      slug: row.slug,
      nameEn: row.name_en,
      nameAr: row.name_ar,
      sortOrder: row.sort_order,
      group: row.group_key,
    })),
  };
}

export async function fetchProductsFromDb(): Promise<{
  source: "supabase" | "fixture";
  products: DbParmejanoProduct[];
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      source: "fixture",
      products: publishedProducts().map((p) => ({ ...p, isAvailable: true })),
    };
  }

  const { data, error } = await supabase
    .from("products")
    .select(
      "slug, category_slug, name_en, name_ar, ingredients_en, ingredients_ar, reference_price_piastres, confirmed_price_piastres, delivery_price_piastres, published, featured, is_available, verification_status, notes, source_url, last_verified",
    )
    .eq("published", true)
    .order("slug", { ascending: true });

  if (error || !data || data.length === 0) {
    return {
      source: "fixture",
      products: publishedProducts().map((p) => ({ ...p, isAvailable: true })),
    };
  }

  const products = data.map((row) => ({
    id: row.slug,
    slug: row.slug,
    category: row.category_slug,
    nameEn: row.name_en,
    nameAr: row.name_ar,
    ingredientsEn: Array.isArray(row.ingredients_en)
      ? (row.ingredients_en as string[])
      : [],
    ingredientsAr: Array.isArray(row.ingredients_ar)
      ? (row.ingredients_ar as string[])
      : [],
    referencePricePiastres: row.reference_price_piastres,
    confirmedPricePiastres: row.confirmed_price_piastres,
    deliveryPricePiastres: row.delivery_price_piastres,
    published: row.published,
    featured: row.featured,
    isAvailable: row.is_available ?? true,
    allergens: null,
    dietary: null,
    verificationStatus: row.verification_status,
    notes: row.notes,
    sourceUrl: row.source_url ?? "",
    lastVerified: row.last_verified ?? "",
  })) as DbParmejanoProduct[];

  return { source: "supabase", products };
}

export async function fetchToppingsFromDb(): Promise<{
  source: "supabase" | "fixture";
  toppings: ParmejanoTopping[];
}> {
  const supabase = getSupabaseClient();
  if (!supabase) return { source: "fixture", toppings: parmejanoToppings };

  const { data, error } = await supabase
    .from("toppings")
    .select(
      "id, name_en, name_ar, price_piastres, compatible_categories, verification_status",
    )
    .eq("is_available", true)
    .order("price_piastres", { ascending: true });

  if (error || !data || data.length === 0) {
    return { source: "fixture", toppings: parmejanoToppings };
  }

  return {
    source: "supabase",
    toppings: data.map((row) => ({
      id: row.id,
      nameEn: row.name_en,
      nameAr: row.name_ar,
      pricePiastres: row.price_piastres,
      compatibleCategories: Array.isArray(row.compatible_categories)
        ? (row.compatible_categories as string[])
        : [],
      verificationStatus: row.verification_status,
    })),
  };
}

export async function fetchOpeningHoursFromDb() {
  const supabase = getSupabaseClient();
  if (!supabase) return { source: "fixture" as const, hours: parmejanoHours };

  const { data, error } = await supabase.from("opening_hours").select("*");
  if (error || !data || data.length === 0) {
    return { source: "fixture" as const, hours: parmejanoHours };
  }

  return {
    source: "supabase" as const,
    hours: data.map((row) => ({
      id: row.id,
      timezone: row.timezone,
      days: row.days,
      reportedOpen: row.reported_open,
      reportedClose: row.reported_close,
      reportedLabelEn: row.reported_label_en,
      reportedLabelAr: row.reported_label_ar,
      alternateOpen: row.alternate_open,
      alternateNoteEn: row.alternate_note_en,
      alternateNoteAr: row.alternate_note_ar,
      verificationStatus: row.verification_status,
      ownerApproved: row.owner_approved,
    })),
  };
}

export async function fetchMediaAssetsFromDb(): Promise<{
  source: "supabase" | "fixture";
  videos: VenueVideo[];
  photos: VenuePhoto[];
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      source: "fixture",
      videos: PARMEJANO_VIDEOS,
      photos: PARMEJANO_PHOTOS,
    };
  }

  const { data, error } = await supabase
    .from("media_assets")
    .select(
      "id, kind, src, poster, title_ar, title_en, caption_ar, caption_en, badge_ar, badge_en, category, sort_order",
    )
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return {
      source: "fixture",
      videos: PARMEJANO_VIDEOS,
      photos: PARMEJANO_PHOTOS,
    };
  }

  const videos: VenueVideo[] = data
    .filter((r) => r.kind === "video")
    .map((r) => ({
      id: r.id,
      src: r.src,
      poster: r.poster ?? "/media/parmejano/photos/photo-01.jpg",
      titleAr: r.title_ar,
      titleEn: r.title_en,
      captionAr: r.caption_ar ?? "",
      captionEn: r.caption_en ?? "",
      ...(r.badge_ar ? { badgeAr: r.badge_ar } : {}),
      ...(r.badge_en ? { badgeEn: r.badge_en } : {}),
    }));

  const validPhotoCat = (c: string): Exclude<VenueCategory, "all"> =>
    c === "atmosphere" || c === "details" ? c : "featured";

  const photos: VenuePhoto[] = data
    .filter((r) => r.kind === "photo")
    .map((r) => ({
      id: r.id,
      src: r.src,
      titleAr: r.title_ar,
      titleEn: r.title_en,
      category: validPhotoCat(r.category),
    }));

  return {
    source: "supabase",
    videos: videos.length > 0 ? videos : PARMEJANO_VIDEOS,
    photos: photos.length > 0 ? photos : PARMEJANO_PHOTOS,
  };
}

export async function fetchReviewsFromDb(limit = 8): Promise<{
  source: "supabase" | "fixture";
  reviews: PublicReview[];
}> {
  const supabase = getSupabaseClient();
  if (!supabase) return { source: "fixture", reviews: [] };

  const { data, error } = await supabase
    .from("order_reviews")
    .select("id, rating, comment, guest_name, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) return { source: "fixture", reviews: [] };
  return { source: "supabase", reviews: data as PublicReview[] };
}
