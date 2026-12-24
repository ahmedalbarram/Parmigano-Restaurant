"use client";

import { useMemo } from "react";
import { motion} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { parmejanoImageFor } from "@/lib/parmejano-images";

export type BestSellerRow = {
  slug: string;
  name_ar: string;
  name_en: string;
  category_slug: string;
  units_sold: number;
  order_count: number;
  price_piastres: number;
  estimated_revenue_piastres: number;
};

type OrderLike = {
  id?: string;
  order_token?: string;
  status: string;
  items: unknown;
};

type ProductLike = {
  slug: string;
  category_slug: string;
  name_ar: string;
  name_en: string;
  confirmed_price_piastres: number | null;
  reference_price_piastres: number | null;
};

export function computeBestSellers(
  orders: OrderLike[],
  products: ProductLike[],
  limit = 8,
): BestSellerRow[] {
  const prodMap = new Map<string, ProductLike>();
  for (const p of products) prodMap.set(p.slug, p);

  const agg = new Map<
    string,
    { units: number; orderIds: Set<string> }
  >();

  orders.forEach((order, idx) => {
    if (order.status === "cancelled") return;
    if (!Array.isArray(order.items)) return;
    const oid = order.order_token || order.id || String(idx);
    for (const raw of order.items) {
      if (!raw || typeof raw !== "object") continue;
      const line = raw as { slug?: unknown; id?: unknown; quantity?: unknown };
      const slug =
        typeof line.slug === "string" && line.slug.trim()
          ? line.slug.trim()
          : typeof line.id === "string" && line.id.trim()
            ? line.id.trim()
            : "";
      if (!slug || slug === "custom") continue;
      const qty =
        typeof line.quantity === "number" && Number.isFinite(line.quantity)
          ? Math.max(1, Math.round(line.quantity))
          : 1;
      const cur = agg.get(slug) ?? { units: 0, orderIds: new Set<string>() };
      cur.units += qty;
      cur.orderIds.add(oid);
      agg.set(slug, cur);
    }
  });

  const rows: BestSellerRow[] = [];
  for (const [slug, stat] of agg.entries()) {
    const p = prodMap.get(slug);
    const pricePiastres =
      p?.confirmed_price_piastres ?? p?.reference_price_piastres ?? 0;
    rows.push({
      slug,
      name_ar: p?.name_ar ?? slug,
      name_en: p?.name_en ?? slug,
      category_slug: p?.category_slug ?? "menu",
      units_sold: stat.units,
      order_count: stat.orderIds.size,
      price_piastres: pricePiastres,
      estimated_revenue_piastres: stat.units * pricePiastres,
    });
  }

  return rows
    .sort((a, b) => b.units_sold - a.units_sold || b.order_count - a.order_count)
    .slice(0, limit);
}

export function BestSellersCard({
  locale,
  orders,
  products,
  initialRows = [],
  limit = 8,
  title,
  subtitle,
}: {
  locale: "ar" | "en";
  orders: OrderLike[];
  products: ProductLike[];
  initialRows?: BestSellerRow[];
  limit?: number;
  title?: string;
  subtitle?: string;
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();

  const rows = useMemo(() => {
    const live = computeBestSellers(orders, products, limit);
    if (live.length > 0) return live;
    return initialRows.slice(0, limit);
  }, [orders, products, initialRows, limit]);

  const maxUnits = Math.max(1, ...rows.map((r) => r.units_sold));

  return (
    <div className="ad-card bs-card">
      <div className="bs-head">
        <div>
          <h2>{title ?? (isAr ? "🏆 أفضل المبيعات (Best Sellers)" : "🏆 Best Sellers")}</h2>
          <p className="bs-sub">
            {subtitle ??
              (isAr
                ? "مربوط مباشرة بجدول الطلبات والمنتجات في Supabase · يُحدّث تلقائياً مع كل طلب."
                : "Aggregated directly from Supabase orders & products · updates live on every order.")}
          </p>
        </div>
        <span className="bs-live-pill">
          <i aria-hidden="true" />
          {isAr ? "حساب تلقائي" : "Live ranking"}
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="bs-empty">
          <span className="bs-empty-icon" aria-hidden="true">🍕</span>
          <strong>
            {isAr
              ? "لسه مفيش مبيعات مسجّلة حتى الآن"
              : "No recorded sales yet"}
          </strong>
          <p>
            {isAr
              ? "أول ما العملاء يبدأوا يطلبوا من المنيو، أكثر الأصناف طلباً هتظهر هنا تلقائياً بالترتيب (#1، #2، #3...) مع عدد القطع والمبيعات المتوقعة."
              : "As soon as customers place orders, the top-selling menu items will automatically rank here (#1, #2, #3...) with units sold and revenue."}
          </p>
        </div>
      ) : (
        <ol className="bs-list">
          {rows.map((row, idx) => {
            const pct = Math.max(6, Math.round((row.units_sold / maxUnits) * 100));
            const rankClass =
              idx === 0 ? "is-gold" : idx === 1 ? "is-silver" : idx === 2 ? "is-bronze" : "";
            return (
              <motion.li
                key={row.slug}
                className="bs-item"
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: idx * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <span className={`bs-rank ${rankClass}`} dir="ltr">
                  #{idx + 1}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized menu thumb */}
                <img
                  className="bs-thumb"
                  src={parmejanoImageFor(row.slug, row.category_slug)}
                  alt=""
                  width={48}
                  height={48}
                  loading="lazy"
                />
                <div className="bs-info">
                  <div className="bs-name-row">
                    <strong>{isAr ? row.name_ar : row.name_en}</strong>
                    <span className="bs-cat">
                      <code>{row.category_slug}</code>
                    </span>
                  </div>
                  <div className="bs-bar-track" aria-hidden="true">
                    <motion.div
                      className={`bs-bar-fill ${rankClass}`}
                      initial={reduced ? false : { width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.75, delay: 0.08 + idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>
                <div className="bs-metrics">
                  <strong>
                    <bdi dir="ltr">{row.units_sold}</bdi>{" "}
                    {isAr ? "قطعة" : "sold"}
                  </strong>
                  <span>
                    <bdi dir="ltr">{row.order_count}</bdi>{" "}
                    {isAr ? "طلب" : "orders"}
                    {row.estimated_revenue_piastres > 0 ? (
                      <>
                        {" · "}
                        <bdi dir="ltr">
                          {Math.round(row.estimated_revenue_piastres / 100)}
                        </bdi>{" "}
                        {isAr ? "ج.م" : "EGP"}
                      </>
                    ) : null}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
