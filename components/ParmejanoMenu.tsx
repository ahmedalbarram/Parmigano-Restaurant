"use client";

import { useMemo } from "react";
import { Catalog } from "@/components/Catalog";
import { parmejanoImageFor } from "@/lib/parmejano-images";
import type { ShowcaseItem } from "@/lib/presentation";
import { normalizeSearch } from "@/lib/product";

type MenuCategory = {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  sortOrder: number;
  group: string;
};

type MenuProduct = {
  id: string;
  slug: string;
  category: string;
  nameEn: string;
  nameAr: string;
  ingredientsEn: string[];
  ingredientsAr: string[];
  referencePricePiastres: number | null;
  confirmedPricePiastres: number | null;
  deliveryPricePiastres: number | null;
  published: boolean;
  featured: boolean;
  isAvailable?: boolean;
  verificationStatus: string;
  notes: string | null;
};

function fmtEgp(piastres: number | null, isAr: boolean) {
  if (piastres === null) return isAr ? "غير مؤكد" : "TBD";
  const amount = piastres / 100;
  return isAr ? `${amount} ج.م` : `EGP ${amount}`;
}

function mapDrinkAwareGroup(item: MenuProduct, catGroup: string): string {
  if (item.category === "hot-coffee" || item.slug === "tea") return "hotDrinks";
  if (catGroup === "drinks") return "coldDrinks";
  if (catGroup === "pizza") return "pizza";
  if (catGroup === "dessert" || catGroup === "desserts") return "desserts";
  if (catGroup === "sides") return "sides";
  return "pizza";
}

export function ParmejanoMenu({
  locale,
  root,
  categories,
  products,
  initialGroup = "",
  initialSearch = "",
  initialCompact = false,
}: {
  locale: "ar" | "en";
  root: string;
  categories: MenuCategory[];
  products: MenuProduct[];
  initialGroup?: string;
  initialSearch?: string;
  initialCompact?: boolean;
}) {
  const isAr = locale === "ar";
  const categoryBySlug = useMemo(() => {
    const map = new Map<string, MenuCategory>();
    for (const c of categories) map.set(c.slug, c);
    return map;
  }, [categories]);

  const displayItems: ShowcaseItem[] = useMemo(() => {
    return products.map((item) => {
      const cat = categoryBySlug.get(item.category);
      const group = mapDrinkAwareGroup(item, cat?.group ?? "pizza");
      const name = isAr ? item.nameAr : item.nameEn;
      const altName = isAr ? item.nameEn : item.nameAr;
      const ingList = isAr ? item.ingredientsAr : item.ingredientsEn;
      const ingredients =
        ingList.length > 0
          ? ingList.join(isAr ? "، " : ", ")
          : isAr
            ? `${cat?.nameAr ?? "بارميجانو"} · ${item.nameEn}`
            : `${cat?.nameEn ?? "Parmejano"} · ${item.nameAr}`;

      const refPrice = item.confirmedPricePiastres ?? item.referencePricePiastres;
      const variants: { label: string; price: string }[] = [
        {
          label: "",
          price: fmtEgp(refPrice, isAr),
        },
      ];

      const badgeKind =
        item.verificationStatus === "conflicting"
          ? "hot"
          : item.featured
            ? "best"
            : item.verificationStatus === "unverified"
              ? "new"
              : undefined;

      return {
        id: item.slug,
        group,
        groupLabel: isAr ? cat?.nameAr : cat?.nameEn,
        name,
        ingredients,
        alt: `${name} — ${altName}`,
        soldOut: item.isAvailable === false,
        flags: [],
        search: normalizeSearch(
          [
            item.nameEn,
            item.nameAr,
            item.slug,
            cat?.nameEn ?? "",
            cat?.nameAr ?? "",
            ...item.ingredientsEn,
            ...item.ingredientsAr,
          ].join(" "),
        ),
        variants,
        imageSrc: parmejanoImageFor(item.slug, item.category),
        badgeKind,
        note: item.notes ?? undefined,
      };
    });
  }, [products, categoryBySlug, isAr]);

  return (
    <main id="main" className="wrap menu-page">
      <div className="menu-title">
        <h1>{isAr ? "منيو بارميجانو" : "Parmejano Menu"}</h1>
        <p>
          {isAr
            ? `${products.length} صنف مرجعي من كفر عبده، الإسكندرية · الأسعار بالجنيه المصري (عرض تجريبي)`
            : `${products.length} reference items from Kafr Abdo, Alexandria · Prices in EGP (demo mode)`}
        </p>
      </div>

      <Catalog
        root={root}
        items={displayItems}
        initialCompact={initialCompact}
        initialSearch={initialSearch}
        initialGroup={initialGroup}
        availableGroups={["pizza", "sides", "hotDrinks", "coldDrinks", "desserts"]}
        labels={{
          showcase: isAr ? "كروت كبيرة" : "Large cards",
          compact: isAr ? "عرض مختصر" : "Compact grid",
          backToMenu: isAr ? "ارجع لأول المنيو" : "Back to menu top",
          all: isAr ? "الكل" : "All",
          pizza: isAr ? "بيتزا" : "Pizza",
          slices: isAr ? "سلايز" : "Slices",
          sides: isAr ? "مقبلات" : "Appetizers",
          hotDrinks: isAr ? "مشروبات ساخنة" : "Hot drinks",
          coldDrinks: isAr ? "مشروبات باردة" : "Cold drinks",
          desserts: isAr ? "بيتزا حلوة" : "Sweet Pizza",
          drinks: isAr ? "مشروبات" : "Drinks",
          search: isAr ? "دوّر على صنف أو مكوّن" : "Search dishes or ingredients",
          clear: isAr ? "امسح البحث" : "Clear search",
          noResults: isAr ? "مفيش أصناف مطابقة للبحث" : "No dishes match your search",
          reset: isAr ? "اعرض المنيو كله" : "Show the full menu",
          results: isAr ? "عدد الأصناف" : "Dishes found",
          soldOut: isAr ? "خلصت النهارده" : "Sold out today",
          details: isAr ? "التفاصيل والإضافات" : "Details & extras",
          sizes: isAr ? "التفاصيل والإضافات" : "Details & extras",
          categories: isAr ? "أقسام المنيو" : "Menu categories",
          badges: {
            best: isAr ? "اختيار بارميجانو" : "Featured",
            hot: isAr ? "قيد المراجعة" : "Conflict noted",
            new: isAr ? "قيد التأكيد" : "Pending confirm",
          },
        }}
      />

    </main>
  );
}
