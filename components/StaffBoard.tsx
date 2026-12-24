"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { animate, motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { parmejanoImageFor } from "@/lib/parmejano-images";
import { BestSellersCard, type BestSellerRow } from "@/components/BestSellersCard";
import { unpackOrderItems } from "@/lib/demo-order";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { StaffMember } from "@/lib/supabase/server";
import { RecipeDetail } from "./RecipeArt";
import { findParmejanoProduct, parmejanoToppings } from "@/lib/parmejano";
import { useCart } from "./Cart";
import { Arrow, Oven } from "./Graphics";
import {
  orderStatuses,
  cancelReasons,
  nextStatusFor,
  canCancel,
  type OrderStatus,
  type CancelReason,
} from "@/lib/staff-demo";
import { type Line, type Method } from "@/lib/cart";
import type ar from "@/messages/ar.json";

export type StaffLabels = typeof ar.staff;

export type DbOrderRow = {
  id: string;
  order_token: string;
  status: string;
  method: string;
  note: string;
  payment_method: string;
  subtotal_piastres: number;
  fee_piastres: number;
  total_piastres: number;
  items: unknown;
  cancel_reason: string | null;
  created_at: string;
  updated_at: string;
};

export type DbReservationRow = {
  id: string;
  reference_code: string;
  guest_name: string;
  guest_phone: string;
  party_size: number;
  seating: string;
  occasion: string;
  reservation_date: string;
  reservation_time: string;
  notes: string | null;
  status: "pending" | "confirmed" | "cancelled";
  created_at: string;
};

export type DbProductRow = {
  slug: string;
  category_slug: string;
  name_en: string;
  name_ar: string;
  reference_price_piastres: number | null;
  confirmed_price_piastres: number | null;
  is_available: boolean;
  featured: boolean;
};

export type DbContactRow = {
  id: string;
  name: string;
  phone: string;
  message: string;
  created_at: string;
};

export type DbReviewRow = {
  id: string;
  order_token: string;
  rating: number;
  comment: string | null;
  guest_name: string;
  is_published: boolean;
  created_at: string;
};

type StaffTab = "orders" | "reservations" | "menu" | "bestsellers" | "reviews" | "messages";

function safeStatus(s: string): OrderStatus {
  return (orderStatuses as readonly string[]).includes(s)
    ? (s as OrderStatus)
    : "new";
}

function safeMethod(m: string): Method {
  return m === "zoneA" || m === "zoneB" ? m : "pickup";
}

function safeLines(raw: unknown): Line[] {
  return unpackOrderItems(raw)?.lines ?? [];
}

function formatStamp(iso: string, isAr: boolean): string {
  try {
    return new Intl.DateTimeFormat(isAr ? "ar-EG" : "en-GB", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLElement>(null);
  const prev = useRef(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.textContent = String(value);
      prev.current = value;
      return;
    }
    const controls = animate(prev.current, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = String(Math.round(v));
      },
    });
    prev.current = value;
    return () => controls.stop();
  }, [value, reduced]);
  return <strong ref={ref}>0</strong>;
}

export function StaffBoard({
  locale,
  staff,
  labels,
  initialOrders,
  initialReservations,
  initialProducts,
  initialMessages,
  initialBestSellers = [],
  initialReviews = [],
}: {
  locale: "ar" | "en";
  staff: StaffMember;
  labels: StaffLabels;
  initialOrders: DbOrderRow[];
  initialReservations: DbReservationRow[];
  initialProducts: DbProductRow[];
  initialMessages: DbContactRow[];
  initialBestSellers?: BestSellerRow[];
  initialReviews?: DbReviewRow[];
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const { builder, root, order: o, names, extraNames, price } = useCart();

  const [tab, setTab] = useState<StaffTab>("orders");
  const [orders, setOrders] = useState<DbOrderRow[]>(initialOrders);
  const [reservations, setReservations] =
    useState<DbReservationRow[]>(initialReservations);
  const [products, setProducts] = useState<DbProductRow[]>(initialProducts);
  const [messages] = useState<DbContactRow[]>(initialMessages);
  const [reviews, setReviews] = useState<DbReviewRow[]>(initialReviews);

  const [realtimeLive, setRealtimeLive] = useState(false);
  const [busyKey, setBusyKey] = useState<string>("");
  const [toast, setToast] = useState<string>("");

  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [cancelling, setCancelling] = useState<string>("");
  const [reason, setReason] = useState<CancelReason>("customer_request");

  const [menuQuery, setMenuQuery] = useState("");
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  const canEditPrices = staff.role !== "kitchen";

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? "" : cur));
    }, 3200);
  }

  // Live Supabase Realtime subscription on orders & reservations
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const channel = supabase
      .channel("parmejano-staff-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const incoming = payload.new as DbOrderRow;
            setOrders((prev) =>
              prev.some((x) => x.order_token === incoming.order_token)
                ? prev
                : [incoming, ...prev],
            );
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as DbOrderRow;
            setOrders((prev) =>
              prev.map((x) =>
                x.order_token === updated.order_token ? updated : x,
              ),
            );
          } else if (payload.eventType === "DELETE") {
            const oldRow = payload.old as { order_token?: string; id?: string };
            setOrders((prev) =>
              prev.filter(
                (x) =>
                  x.order_token !== oldRow.order_token && x.id !== oldRow.id,
              ),
            );
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservations" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const incoming = payload.new as DbReservationRow;
            setReservations((prev) =>
              prev.some((x) => x.id === incoming.id)
                ? prev
                : [incoming, ...prev],
            );
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as DbReservationRow;
            setReservations((prev) =>
              prev.map((x) => (x.id === updated.id ? updated : x)),
            );
          }
        },
      )
      .subscribe((status) => {
        setRealtimeLive(status === "SUBSCRIBED");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  async function callStaffAction<T>(
    key: string,
    body: Record<string, unknown>,
  ): Promise<T | null> {
    setBusyKey(key);
    try {
      const res = await fetch("/api/staff/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(
          data?.error ||
            (isAr ? "تعذّر تنفيذ الإجراء." : "Failed to execute action."),
        );
        return null;
      }
      return data as T;
    } catch {
      notify(isAr ? "خطأ في الاتصال بالخادم." : "Network error.");
      return null;
    } finally {
      setBusyKey("");
    }
  }

  async function handleCreateSampleOrder() {
    const data = await callStaffAction<{ ok: boolean; order: DbOrderRow }>(
      "sample",
      { action: "create_sample_order" },
    );
    if (data?.order) {
      setOrders((prev) =>
        prev.some((x) => x.order_token === data.order.order_token)
          ? prev
          : [data.order, ...prev],
      );
      setTab("orders");
      notify(
        isAr
          ? "تم إنشاء طلب تجريبي جديد في Supabase!"
          : "Created a live sample order in Supabase!",
      );
    }
  }

  async function handleOrderStatus(
    orderToken: string,
    nextStatus: OrderStatus,
    cancelReason?: CancelReason,
  ) {
    const data = await callStaffAction<{ ok: boolean; order: DbOrderRow }>(
      `order:${orderToken}`,
      {
        action: "order_status",
        orderToken,
        nextStatus,
        ...(cancelReason ? { cancelReason } : {}),
      },
    );
    if (data?.order) {
      setOrders((prev) =>
        prev.map((x) =>
          x.order_token === data.order.order_token ? data.order : x,
        ),
      );
      setCancelling("");
    }
  }

  async function handleReservationStatus(
    id: string,
    status: "pending" | "confirmed" | "cancelled",
  ) {
    const data = await callStaffAction<{
      ok: boolean;
      reservation: DbReservationRow;
    }>(`res:${id}`, {
      action: "reservation_status",
      id,
      status,
    });
    if (data?.reservation) {
      setReservations((prev) =>
        prev.map((x) => (x.id === data.reservation.id ? data.reservation : x)),
      );
      notify(isAr ? "تم تحديث حالة الحجز." : "Reservation status updated.");
    }
  }

  async function handleToggleProduct(slug: string, nextAvailable: boolean) {
    const data = await callStaffAction<{ ok: boolean; product: DbProductRow }>(
      `prod:${slug}`,
      {
        action: "toggle_product",
        slug,
        isAvailable: nextAvailable,
      },
    );
    if (data?.product) {
      setProducts((prev) =>
        prev.map((p) => (p.slug === slug ? data.product : p)),
      );
      notify(
        nextAvailable
          ? isAr
            ? "تم تفعيل الصنف في المنيو."
            : "Item marked available on menu."
          : isAr
            ? "تم إيقاف الصنف مؤقتاً (خلص النهارده)."
            : "Item marked sold out today.",
      );
    }
  }

  async function handleSavePrice(slug: string) {
    const rawVal = priceDrafts[slug];
    const parsedEgp = Number.parseInt(rawVal ?? "", 10);
    if (!Number.isFinite(parsedEgp) || parsedEgp < 5 || parsedEgp > 5000) {
      notify(
        isAr
          ? "أدخل سعراً صحيحاً بين 5 و 5000 ج.م."
          : "Enter a valid price between 5 and 5000 EGP.",
      );
      return;
    }
    const data = await callStaffAction<{ ok: boolean; product: DbProductRow }>(
      `price:${slug}`,
      {
        action: "update_product_price",
        slug,
        priceEgp: parsedEgp,
      },
    );
    if (data?.product) {
      setProducts((prev) =>
        prev.map((p) => (p.slug === slug ? data.product : p)),
      );
      setPriceDrafts((prev) => {
        const next = { ...prev };
        delete next[slug];
        return next;
      });
      notify(
        isAr
          ? `تم تحديث السعر إلى ${parsedEgp} ج.م في Supabase.`
          : `Updated price to EGP ${parsedEgp} in Supabase.`,
      );
    }
  }

  const visibleOrders = useMemo(
    () =>
      orders.filter(
        (item) => filter === "all" || safeStatus(item.status) === filter,
      ),
    [orders, filter],
  );

  const activeOrdersCount = useMemo(
    () =>
      orders.filter((x) => {
        const st = safeStatus(x.status);
        return st !== "completed" && st !== "cancelled";
      }).length,
    [orders],
  );

  const pendingResCount = useMemo(
    () => reservations.filter((r) => r.status === "pending").length,
    [reservations],
  );

  const soldOutCount = useMemo(
    () => products.filter((p) => !p.is_available).length,
    [products],
  );

  const filteredProducts = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name_ar.toLowerCase().includes(q) ||
        p.name_en.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.category_slug.toLowerCase().includes(q),
    );
  }, [products, menuQuery]);

  const filters: Array<"all" | OrderStatus> = ["all", ...orderStatuses];

  const tabsDef: { id: StaffTab; label: string; badge: number }[] = [
    {
      id: "orders",
      label: isAr ? "الطلبات الحية" : "Live Orders",
      badge: activeOrdersCount,
    },
    {
      id: "reservations",
      label: isAr ? "حجوزات الطاولات" : "Reservations",
      badge: pendingResCount,
    },
    {
      id: "menu",
      label: canEditPrices
        ? isAr
          ? "المنيو والأسعار"
          : "Menu & Prices"
        : isAr
          ? "توافر الأصناف"
          : "Availability",
      badge: products.length,
    },
    ...(canEditPrices
      ? [
          {
            id: "bestsellers" as const,
            label: isAr ? "🏆 الأكثر مبيعاً" : "🏆 Best Sellers",
            badge: orders.filter((x) => x.status !== "cancelled").length,
          },
          {
            id: "reviews" as const,
            label: isAr ? "⭐ التقييمات" : "⭐ Reviews",
            badge: reviews.length,
          },
          {
            id: "messages" as const,
            label: isAr ? "رسائل التواصل" : "Messages",
            badge: messages.length,
          },
        ]
      : []),
  ];

  const roleLabels: Record<StaffMember["role"], string> = {
    admin: isAr ? "أدمن" : "Admin",
    owner: isAr ? "المالك / الإدارة" : "Owner",
    manager: isAr ? "مدير الفرع" : "Manager",
    kitchen: isAr ? "المطبخ" : "Kitchen",
  };

  const paymentLabels: Record<string, string> = {
    cash: isAr ? "كاش" : "Cash",
    card_on_delivery: isAr ? "بطاقة عند الاستلام" : "Card POS",
    instapay_demo: "InstaPay",
    online_pending: isAr ? "دفع إلكتروني" : "Online",
  };

  const seatingLabels: Record<string, string> = {
    indoor: isAr ? "صالة داخلية" : "Indoor hall",
    family: isAr ? "ركن العائلات" : "Family table",
    quick: isAr ? "طاولة سريعة" : "Quick table",
  };

  const occasionLabels: Record<string, string> = {
    casual: isAr ? "زيارة عادية" : "Casual",
    birthday: isAr ? "عيد ميلاد" : "Birthday",
    gathering: isAr ? "عزومة أصحاب" : "Gathering",
    date: isAr ? "مناسبة خاصة" : "Special date",
  };

  return (
    <main id="main" className="wrap staff-page">
      {/* Staff Portal Hero: identity, live status, KPIs */}
      <motion.header
        className="sp-hero"
        data-role={staff.role}
        initial={reduced ? false : { opacity: 0, y: 22 }}
        animate={reduced ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="sp-hero-glow" aria-hidden="true" />
        <div className="sp-hero-grain" aria-hidden="true" />
        <div className="sp-hero-top">
          <div className="sp-hero-id">
            {staff.role === "admin" ? (
              /* eslint-disable-next-line @next/next/no-img-element -- local optimized avatar */
              <img
                className="sp-avatar sp-avatar-img"
                src="/media/admin/ahmed-mahmoud.webp"
                alt={staff.full_name}
                width={72}
                height={72}
              />
            ) : (
              <motion.span
                className="sp-avatar"
                aria-hidden="true"
                initial={reduced ? false : { scale: 0.5, rotate: -18, opacity: 0 }}
                animate={reduced ? undefined : { scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.1 }}
              >
                {[...staff.full_name][0] ?? "P"}
              </motion.span>
            )}
            <div>
              <p className="sp-hello">
                {isAr ? "أهلاً بيك في غرفة التحكم" : "Welcome to the control room"}
              </p>
              <h1>{staff.full_name}</h1>
              <div className="sp-hero-meta">
                <span className="staff-role-pill" data-role={staff.role}>
                  {roleLabels[staff.role]}
                </span>
                <span className={`sp-live ${realtimeLive ? "is-live" : ""}`}>
                  <i aria-hidden="true" />
                  {realtimeLive
                    ? isAr
                      ? "متصل لحظياً"
                      : "Live sync"
                    : isAr
                      ? "جاري الاتصال..."
                      : "Connecting..."}
                </span>
              </div>
            </div>
          </div>

          <div className="sp-hero-actions">
            {canEditPrices ? (
              <button
                type="button"
                className="sp-btn sp-btn--butter"
                disabled={busyKey === "sample"}
                onClick={handleCreateSampleOrder}
              >
                {busyKey === "sample"
                  ? isAr
                    ? "جاري الإنشاء..."
                    : "Creating..."
                  : isAr
                    ? "+ طلب تجريبي"
                    : "+ Test order"}
              </button>
            ) : null}
            <form
              action={`/auth/signout?locale=${locale}`}
              method="post"
              style={{ margin: 0 }}
            >
              <button type="submit" className="sp-btn sp-btn--ghost">
                {isAr ? "تسجيل خروج" : "Sign out"}
              </button>
            </form>
          </div>
        </div>

        <p className="sp-hero-sub">
          {staff.role === "kitchen"
            ? isAr
              ? "شاشة المطبخ: استقبل الطلبات الجديدة، قدّمها خطوة بخطوة، وأوقف أي صنف خلص."
              : "Kitchen view: receive new orders, move them step by step, and mark items sold out."
            : isAr
              ? "تحكم كامل في الطلبات والحجوزات وأسعار المنيو وتوافر الأصناف لحظة بلحظة."
              : "Full control of orders, reservations, menu prices and item availability in real time."}
        </p>

        <div className="sp-kpis">
          {[
            {
              value: activeOrdersCount,
              label: isAr ? "طلبات نشطة" : "Active orders",
              tone: "tomato",
            },
            {
              value: orders.length,
              label: isAr ? "إجمالي الطلبات" : "Total orders",
              tone: "butter",
            },
            {
              value: pendingResCount,
              label: isAr ? "حجوزات منتظرة" : "Pending bookings",
              tone: "basil",
            },
            {
              value: products.length - soldOutCount,
              label: isAr
                ? `أصناف متاحة · ${soldOutCount} خلصت`
                : `Available · ${soldOutCount} sold out`,
              tone: "paper",
            },
          ].map((k, i) => (
            <motion.div
              key={k.label}
              className="sp-kpi"
              data-tone={k.tone}
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={reduced ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            >
              <CountUp value={k.value} />
              <span>{k.label}</span>
            </motion.div>
          ))}
        </div>
      </motion.header>

      {toast ? (
        <div className="staff-toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}

      {/* Section tabs with sliding indicator */}
      <div className="sp-tabs" role="tablist">
        {tabsDef.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`sp-tab ${tab === item.id ? "is-active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {tab === item.id && !reduced ? (
              <motion.span
                layoutId="sp-tab-pill"
                className="sp-tab-pill"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            ) : tab === item.id ? (
              <span className="sp-tab-pill" aria-hidden="true" />
            ) : null}
            <span className="sp-tab-label">{item.label}</span>
            <bdi className="sp-tab-count">{item.badge}</bdi>
          </button>
        ))}
      </div>

      {/* TAB 1: LIVE ORDERS */}
      {tab === "orders" ? (
        <section aria-label={isAr ? "الطلبات الحية" : "Live Orders"}>
          <div
            className="staff-filters"
            role="group"
            aria-label={labels.statusLabel}
          >
            {filters.map((id) => {
              const active = filter === id;
              const count =
                id === "all"
                  ? orders.length
                  : orders.filter((x) => safeStatus(x.status) === id).length;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  className="staff-filter-btn"
                  onClick={() => setFilter(id)}
                >
                  {active && !reduced && (
                    <motion.span
                      layoutId="staff-filter-pill"
                      className="staff-filter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                    />
                  )}
                  {active && reduced && (
                    <span className="staff-filter-pill" aria-hidden="true" />
                  )}
                  <span className="staff-filter-label">
                    {id === "all" ? labels.all : labels.statuses[id]}{" "}
                    <bdi className="staff-filter-count">{count}</bdi>
                  </span>
                </button>
              );
            })}
          </div>

          {visibleOrders.length === 0 ? (
            <motion.div
              className="empty-cart staff-empty"
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={reduced ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.38 }}
            >
              <div className="empty-cart-emblem" aria-hidden="true">
                <Oven />
              </div>
              <h2>{labels.empty}</h2>
              <p>{labels.emptyHint}</p>
              <Link className="cta" href={root + "/menu"}>
                {labels.goMenu}
                <Arrow />
              </Link>
            </motion.div>
          ) : (
            <ul className="staff-grid">
              <AnimatePresence mode="popLayout">
                {visibleOrders.map((row) => {
                  const st = safeStatus(row.status);
                  const method = safeMethod(row.method);
                  const lines = safeLines(row.items);
                  const next = nextStatusFor(st, method);
                  const cancellable = canCancel(st);
                  const isCancelling = cancelling === row.order_token;
                  const rowBusy = busyKey === `order:${row.order_token}`;
                  const cancelReasonKey = (
                    cancelReasons as readonly string[]
                  ).includes(row.cancel_reason ?? "")
                    ? (row.cancel_reason as CancelReason)
                    : null;

                  return (
                    <motion.li
                      key={row.order_token}
                      layout={!reduced}
                      className="staff-card"
                      data-status={st}
                      initial={
                        reduced ? false : { opacity: 0, y: 20, scale: 0.97 }
                      }
                      animate={
                        reduced ? undefined : { opacity: 1, y: 0, scale: 1 }
                      }
                      exit={reduced ? undefined : { opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="staff-card-top">
                        <div>
                          <bdi dir="ltr" className="ticket-number">
                            #{row.order_token.slice(0, 8).toUpperCase()}
                          </bdi>
                          <span className="staff-method">
                            {method === "pickup"
                              ? o.pickup
                              : o.delivery + " · " + o[method]}
                            {" · "}
                            {paymentLabels[row.payment_method] ??
                              row.payment_method}
                          </span>
                          <span className="staff-time-meta">
                            {formatStamp(row.created_at, isAr)}
                          </span>
                        </div>
                        <span className="status-chip" data-status={st}>
                          {labels.statuses[st]}
                        </span>
                      </div>

                      <ul className="staff-lines">
                        {lines.map((line, i) => (
                          <li key={i}>
                            <strong>
                              {line.quantity} ×{" "}
                              {line.id === "custom"
                                ? line.recipe.name
                                : line.id === "parmejano"
                                  ? (() => {
                                      const pmj = findParmejanoProduct(
                                        line.slug,
                                      );
                                      return pmj
                                        ? isAr
                                          ? pmj.nameAr
                                          : pmj.nameEn
                                        : line.slug;
                                    })()
                                  : names[line.id]}
                            </strong>
                            {line.id === "custom" ? (
                              <RecipeDetail
                                recipe={line.recipe}
                                labels={builder}
                              />
                            ) : line.id === "parmejano" ? (
                              <span>
                                {line.extras
                                  .map((tid) => {
                                    const found = parmejanoToppings.find(
                                      (t) => t.id === tid,
                                    );
                                    return found
                                      ? isAr
                                        ? found.nameAr
                                        : found.nameEn
                                      : tid;
                                  })
                                  .join(" · ")}
                              </span>
                            ) : (
                              <span>
                                {[
                                  line.size ? line.size + " " + o.cm : "",
                                  ...line.extras.map((id) => extraNames[id]),
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>

                      {cancelReasonKey ? (
                        <p className="staff-reason">
                          {labels.reason}: {labels.reasons[cancelReasonKey]}
                        </p>
                      ) : null}

                      <div className="staff-card-total">
                        <strong>{o.total}</strong>
                        <bdi>{price(row.total_piastres)}</bdi>
                      </div>

                      {isCancelling ? (
                        <div className="staff-cancel-panel">
                          <label className="order-field">
                            {labels.reason}
                            <select
                              value={reason}
                              onChange={(e) =>
                                setReason(e.target.value as CancelReason)
                              }
                            >
                              {cancelReasons.map((r) => (
                                <option key={r} value={r}>
                                  {labels.reasons[r]}
                                </option>
                              ))}
                            </select>
                          </label>
                          <div className="staff-confirm-actions">
                            <button
                              type="button"
                              className="staff-btn-danger"
                              disabled={rowBusy}
                              onClick={() =>
                                handleOrderStatus(
                                  row.order_token,
                                  "cancelled",
                                  reason,
                                )
                              }
                            >
                              {labels.confirmCancel}
                            </button>
                            <button
                              type="button"
                              className="staff-btn-ghost"
                              onClick={() => setCancelling("")}
                            >
                              {labels.keep}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="staff-actions">
                          {next && (
                            <button
                              type="button"
                              className="cta staff-advance-btn"
                              disabled={rowBusy}
                              onClick={() =>
                                handleOrderStatus(row.order_token, next)
                              }
                            >
                              {labels.statuses[next]}
                              <Arrow />
                            </button>
                          )}
                          {cancellable && (
                            <button
                              type="button"
                              className="staff-btn-danger-outline"
                              disabled={rowBusy}
                              onClick={() => {
                                setReason("customer_request");
                                setCancelling(row.order_token);
                              }}
                            >
                              {labels.cancel}
                            </button>
                          )}
                          <Link
                            className="more-link"
                            href={root + "/order/" + row.order_token}
                          >
                            {labels.viewReceipt}
                          </Link>
                        </div>
                      )}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </section>
      ) : null}

      {/* TAB 2: TABLE RESERVATIONS */}
      {tab === "reservations" ? (
        <section aria-label={isAr ? "حجوزات الطاولات" : "Table Reservations"}>
          {reservations.length === 0 ? (
            <div className="empty-cart staff-empty">
              <h2>
                {isAr ? "لا توجد حجوزات مسجلة حالياً" : "No reservations yet"}
              </h2>
              <p>
                {isAr
                  ? "أي طلب حجز طاولة من صفحة الحجوزات يظهر هنا لحظياً."
                  : "Table requests submitted on the Reservations page appear here in real time."}
              </p>
              <Link className="cta" href={`${root}/reservations`}>
                {isAr ? "صفحة حجز الطاولات" : "Open Reservations"}
                <Arrow />
              </Link>
            </div>
          ) : (
            <ul className="staff-grid">
              {reservations.map((res) => {
                const rowBusy = busyKey === `res:${res.id}`;
                return (
                  <li
                    key={res.id}
                    className="staff-card"
                    data-res-status={res.status}
                  >
                    <div className="staff-card-top">
                      <div>
                        <bdi dir="ltr" className="ticket-number">
                          {res.reference_code}
                        </bdi>
                        <span className="staff-method">
                          {res.reservation_date} · {res.reservation_time}
                        </span>
                      </div>
                      <span
                        className="staff-res-badge"
                        data-res-status={res.status}
                      >
                        {res.status === "confirmed"
                          ? isAr
                            ? "مؤكد"
                            : "Confirmed"
                          : res.status === "cancelled"
                            ? isAr
                              ? "ملغي"
                              : "Cancelled"
                            : isAr
                              ? "قيد المراجعة"
                              : "Pending"}
                      </span>
                    </div>

                    <div className="staff-res-details">
                      <p>
                        <strong>{res.guest_name}</strong> ·{" "}
                        <a href={`tel:${res.guest_phone}`} dir="ltr">
                          {res.guest_phone}
                        </a>
                      </p>
                      <p>
                        {isAr
                          ? `${res.party_size} أفراد`
                          : `${res.party_size} guests`}{" "}
                        · {seatingLabels[res.seating] ?? res.seating} ·{" "}
                        {occasionLabels[res.occasion] ?? res.occasion}
                      </p>
                      {res.notes ? (
                        <p className="staff-res-note">“{res.notes}”</p>
                      ) : null}
                    </div>

                    <div className="staff-actions">
                      {res.status !== "confirmed" ? (
                        <button
                          type="button"
                          className="cta staff-advance-btn"
                          disabled={rowBusy}
                          onClick={() =>
                            handleReservationStatus(res.id, "confirmed")
                          }
                        >
                          {isAr ? "تأكيد الحجز" : "Confirm"}
                        </button>
                      ) : null}
                      {res.status !== "cancelled" ? (
                        <button
                          type="button"
                          className="staff-btn-danger-outline"
                          disabled={rowBusy}
                          onClick={() =>
                            handleReservationStatus(res.id, "cancelled")
                          }
                        >
                          {isAr ? "إلغاء" : "Cancel"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="staff-btn-ghost"
                          disabled={rowBusy}
                          onClick={() =>
                            handleReservationStatus(res.id, "pending")
                          }
                        >
                          {isAr ? "إعادة للمراجعة" : "Set pending"}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : null}

      {/* TAB 3: MENU AVAILABILITY & PRICING */}
      {tab === "menu" ? (
        <section aria-label={isAr ? "إدارة المنيو" : "Menu Management"}>
          <div className="staff-menu-toolbar">
            <input
              type="search"
              className="staff-menu-search"
              placeholder={
                isAr
                  ? "ابحث باسم الصنف أو القسم..."
                  : "Search dish name or category..."
              }
              value={menuQuery}
              onChange={(e) => setMenuQuery(e.target.value)}
            />
            {!canEditPrices ? (
              <span className="staff-role-hint">
                {isAr
                  ? "صلاحية المطبخ: تفعيل/إيقاف التوافر (تعديل الأسعار متاح للمالك والمدير)."
                  : "Kitchen role: toggle availability (price edits require Owner/Manager)."}
              </span>
            ) : null}
          </div>

          <div className="staff-menu-list">
            {filteredProducts.map((prod) => {
              const currentEgp = Math.round(
                (prod.confirmed_price_piastres ??
                  prod.reference_price_piastres ??
                  0) / 100,
              );
              const draftVal = priceDrafts[prod.slug] ?? String(currentEgp);
              const priceChanged = draftVal !== String(currentEgp);
              const rowBusy =
                busyKey === `prod:${prod.slug}` ||
                busyKey === `price:${prod.slug}`;

              return (
                <div
                  key={prod.slug}
                  className={`staff-menu-row ${!prod.is_available ? "is-soldout" : ""}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP thumb */}
                  <img
                    className="sp-menu-thumb"
                    src={parmejanoImageFor(prod.slug, prod.category_slug)}
                    alt=""
                    width={56}
                    height={56}
                    loading="lazy"
                  />
                  <div className="staff-menu-info">
                    <strong>{isAr ? prod.name_ar : prod.name_en}</strong>
                    <span>
                      {isAr ? prod.name_en : prod.name_ar} ·{" "}
                      <code>{prod.category_slug}</code>
                    </span>
                  </div>

                  <div className="staff-menu-controls">
                    {canEditPrices ? (
                      <div className="staff-price-edit">
                        <input
                          type="number"
                          min={5}
                          max={5000}
                          dir="ltr"
                          aria-label={
                            isAr
                              ? `سعر ${prod.name_ar}`
                              : `Price for ${prod.name_en}`
                          }
                          value={draftVal}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [prod.slug]: e.target.value,
                            }))
                          }
                        />
                        <span>{isAr ? "ج.م" : "EGP"}</span>
                        {priceChanged ? (
                          <button
                            type="button"
                            className="staff-price-save"
                            disabled={rowBusy}
                            onClick={() => handleSavePrice(prod.slug)}
                          >
                            {isAr ? "حفظ" : "Save"}
                          </button>
                        ) : null}
                      </div>
                    ) : (
                      <strong dir="ltr" className="staff-price-readonly">
                        EGP {currentEgp}
                      </strong>
                    )}

                    <button
                      type="button"
                      className={`staff-avail-toggle ${prod.is_available ? "is-on" : "is-off"}`}
                      disabled={rowBusy}
                      onClick={() =>
                        handleToggleProduct(prod.slug, !prod.is_available)
                      }
                    >
                      {prod.is_available
                        ? isAr
                          ? "● متاح"
                          : "● Available"
                        : isAr
                          ? "✕ خلص النهارده"
                          : "✕ Sold out"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* TAB 4: CONTACT MESSAGES */}
      {tab === "bestsellers" && canEditPrices ? (
        <section aria-label={isAr ? "الأكثر مبيعاً" : "Best Sellers"}>
          <BestSellersCard
            locale={locale}
            orders={orders}
            products={products}
            initialRows={initialBestSellers}
            limit={10}
          />
        </section>
      ) : null}

      {tab === "reviews" && canEditPrices ? (
        <section aria-label={isAr ? "تقييمات العملاء" : "Customer Reviews"}>
          {reviews.length === 0 ? (
            <div className="empty-cart staff-empty">
              <h2>{isAr ? "لا توجد تقييمات بعد" : "No customer reviews yet"}</h2>
              <p>{isAr ? "تقييمات العملاء بعد استلام الطلبات بتظهر هنا مباشرة وتقدر تخفي أو تظهر أي تقييم في الصفحة الرئيسية." : "Ratings submitted by guests after completed orders appear here so you can show or hide them on the homepage."}</p>
            </div>
          ) : (
            <ul className="staff-grid">
              {reviews.map((rev) => (
                <li key={rev.id} className="staff-card">
                  <div className="staff-card-top">
                    <div><strong>{rev.guest_name}</strong><span className="staff-method" dir="ltr">#{rev.order_token.slice(0, 8).toUpperCase()}</span></div>
                    <span className="rv-stars-inline" aria-label={`${rev.rating}/5`}>{"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}</span>
                  </div>
                  <p className="staff-msg-body">{rev.comment || (isAr ? "تقييم بدون تعليق." : "Rated without comment.")}</p>
                  <div className="staff-actions">
                    <button type="button" className={`staff-avail-toggle ${rev.is_published ? "is-on" : "is-off"}`} disabled={busyKey === `rev:${rev.id}`} onClick={async () => { const data = await callStaffAction<{ ok: boolean; review: DbReviewRow }>(`rev:${rev.id}`, { action: "review_toggle", id: rev.id, isPublished: !rev.is_published }); if (data?.review) { setReviews((prev) => prev.map((x) => (x.id === rev.id ? data.review : x))); notify(isAr ? "تم تحديث ظهور التقييم." : "Review visibility updated."); } }}>
                      {rev.is_published ? (isAr ? "● منشور بالهوم" : "● Shown on home") : (isAr ? "مخفي" : "Hidden")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {tab === "messages" && canEditPrices ? (
        <section aria-label={isAr ? "رسائل التواصل" : "Contact Messages"}>
          {messages.length === 0 ? (
            <div className="empty-cart staff-empty">
              <h2>
                {isAr ? "صندوق الرسائل فارغ حالياً" : "No contact messages yet"}
              </h2>
              <p>
                {isAr
                  ? "الرسائل المرسلة من صفحة تواصل ومكاننا تُحفظ مباشرة في Supabase وتظهر هنا."
                  : "Messages sent via the Contact page are stored in Supabase and listed here."}
              </p>
            </div>
          ) : (
            <ul className="staff-grid">
              {messages.map((m) => (
                <li key={m.id} className="staff-card">
                  <div className="staff-card-top">
                    <div>
                      <strong>{m.name}</strong>
                      <span className="staff-method" dir="ltr">
                        <a href={`tel:${m.phone}`}>{m.phone}</a>
                      </span>
                    </div>
                    <span className="staff-time-meta">
                      {formatStamp(m.created_at, isAr)}
                    </span>
                  </div>
                  <p className="staff-msg-body">{m.message}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </main>
  );
}
