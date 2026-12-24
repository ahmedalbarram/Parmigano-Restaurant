"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { animate, motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { orderStatuses } from "@/lib/staff-demo";
import type {
  DbContactRow,
  DbOrderRow,
  DbReservationRow,
} from "@/components/StaffBoard";
import { parmejanoImageFor } from "@/lib/parmejano-images";
import { BestSellersCard, type BestSellerRow } from "@/components/BestSellersCard";

export type AdminOrder = DbOrderRow;
export type AdminReservation = DbReservationRow;
export type AdminMessage = DbContactRow;
export type AdminCategory = {
  slug: string;
  name_ar: string;
  name_en: string;
  sort_order: number;
};
export type AdminProduct = {
  slug: string;
  category_slug: string;
  name_en: string;
  name_ar: string;
  ingredients_en?: string[];
  ingredients_ar?: string[];
  notes?: string | null;
  reference_price_piastres: number | null;
  confirmed_price_piastres: number | null;
  is_available: boolean;
  published: boolean;
  featured: boolean;
};
export type AdminUser = {
  user_id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
  full_name: string | null;
  role: "admin" | "owner" | "manager" | "kitchen" | null;
  is_active: boolean | null;
};
export type AdminMedia = {
  id: string;
  kind: "photo" | "video";
  src: string;
  poster: string | null;
  title_en: string;
  title_ar: string;
  caption_en?: string | null;
  caption_ar?: string | null;
  category?: "featured" | "atmosphere" | "details" | "reel";
  sort_order?: number;
  is_published: boolean;
};
export type AdminReview = {
  id: string;
  order_token: string;
  rating: number;
  comment: string | null;
  guest_name: string;
  is_published: boolean;
  created_at: string;
};
export type AdminSettings = {
  reportedOpen: string;
  reportedClose: string;
  reportedLabelAr: string;
  reportedLabelEn: string;
  alternateNoteAr: string;
  alternateNoteEn: string;
  zoneAFeeEgp: number;
  zoneBFeeEgp: number;
  zoneALabelAr: string;
  zoneALabelEn: string;
  zoneBLabelAr: string;
  zoneBLabelEn: string;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  phoneLocal: string;
  address: string;
};
export type AdminCounts = {
  categories: number;
  toppings: number;
  openingHours: number;
};

type Tab =
  | "overview"
  | "orders"
  | "reservations"
  | "menu"
  | "team"
  | "reviews"
  | "messages"
  | "media"
  | "settings";

type ModalState =
  | { kind: "none" }
  | { kind: "product"; mode: "create" | "edit"; slug?: string }
  | { kind: "media"; mode: "create" | "edit"; id?: string }
  | { kind: "staff"; mode: "create" | "edit"; userId?: string };

const ROLES = ["admin", "owner", "manager", "kitchen"] as const;
const MEDIA_CATS = ["featured", "atmosphere", "details", "reel"] as const;

function CountUp({ value, prefix = "" }: { value: number; prefix?: string }) {
  const ref = useRef<HTMLElement>(null);
  const prev = useRef(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.textContent = prefix + value.toLocaleString("en-US");
      prev.current = value;
      return;
    }
    const c = animate(prev.current, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = prefix + Math.round(v).toLocaleString("en-US");
      },
    });
    prev.current = value;
    return () => c.stop();
  }, [value, reduced, prefix]);
  return <strong ref={ref}>0</strong>;
}

function stamp(iso: string | null, isAr: boolean) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat(isAr ? "ar-EG" : "en-GB", {
      year: "2-digit",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function itemsSummary(items: unknown): string {
  if (!Array.isArray(items)) return "—";
  return items
    .map((l) => {
      const line = l as { quantity?: number; slug?: string; id?: string };
      return `${line.quantity ?? 1}× ${line.slug ?? line.id ?? "?"}`;
    })
    .join("، ");
}

function splitList(raw: string): string[] {
  return raw
    .split(/[,،\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

export function AdminDashboard({
  locale,
  root,
  admin,
  initialOrders,
  initialReservations,
  initialProducts,
  initialMessages,
  initialUsers,
  initialMedia,
  categories,
  counts,
  initialBestSellers = [],
  initialReviews = [],
  initialSettings,
}: {
  locale: "ar" | "en";
  root: string;
  admin: { name: string; email: string };
  initialOrders: AdminOrder[];
  initialReservations: AdminReservation[];
  initialProducts: AdminProduct[];
  initialMessages: AdminMessage[];
  initialUsers: AdminUser[];
  initialMedia: AdminMedia[];
  categories: AdminCategory[];
  counts: AdminCounts;
  initialBestSellers?: BestSellerRow[];
  initialReviews?: AdminReview[];
  initialSettings?: AdminSettings;
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const [tab, setTab] = useState<Tab>("overview");
  const [orders, setOrders] = useState(initialOrders);
  const [reservations, setReservations] = useState(initialReservations);
  const [products, setProducts] = useState(initialProducts);
  const [messages, setMessages] = useState(initialMessages);
  const [users, setUsers] = useState(initialUsers);
  const [media, setMedia] = useState(initialMedia);
  const [reviews, setReviews] = useState<AdminReview[]>(initialReviews);
  const [settingsForm, setSettingsForm] = useState<AdminSettings>(
    initialSettings ?? {
      reportedOpen: "13:00",
      reportedClose: "01:00",
      reportedLabelAr: "يومياً من 1:00 ظهراً حتى 1:00 صباحاً",
      reportedLabelEn: "Daily, 1:00 PM–1:00 AM",
      alternateNoteAr: "",
      alternateNoteEn: "",
      zoneAFeeEgp: 25,
      zoneBFeeEgp: 40,
      zoneALabelAr: "منطقة أ (كفر عبده والمناطق القريبة)",
      zoneALabelEn: "Zone A (Kafr Abdo & nearby)",
      zoneBLabelAr: "منطقة ب (باقي أحياء الإسكندرية)",
      zoneBLabelEn: "Zone B (Wider Alexandria)",
      deliveryEnabled: true,
      pickupEnabled: true,
      phoneLocal: "01016256336",
      address: "كفر عبده، الإسكندرية",
    },
  );
  const [live, setLive] = useState(false);
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");
  const [confirmDel, setConfirmDel] = useState("");
  const [modal, setModal] = useState<ModalState>({ kind: "none" });

  const [orderFilter, setOrderFilter] = useState("all");
  const [menuQuery, setMenuQuery] = useState("");
  const [menuCat, setMenuCat] = useState("all");
  const [priceDraft, setPriceDraft] = useState<Record<string, string>>({});

  // Product modal form state
  const [pForm, setPForm] = useState({
    slug: "",
    categorySlug: categories[0]?.slug ?? "signature-pizza",
    nameAr: "",
    nameEn: "",
    priceEgp: "150",
    ingredientsAr: "",
    ingredientsEn: "",
    notes: "",
    isAvailable: true,
    published: true,
    featured: false,
  });

  // Media modal form state
  const [mForm, setMForm] = useState({
    id: "",
    kind: "photo" as "photo" | "video",
    src: "",
    poster: "",
    titleAr: "",
    titleEn: "",
    captionAr: "",
    captionEn: "",
    category: "featured" as (typeof MEDIA_CATS)[number],
    sortOrder: "100",
    isPublished: true,
  });

  // Staff modal form state
  const [sForm, setSForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "kitchen" as (typeof ROLES)[number],
    active: true,
  });

  const t = (ar: string, en: string) => (isAr ? ar : en);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast((c) => (c === msg ? "" : c)), 3400);
  }

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const ch = supabase
      .channel("parmejano-admin-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as AdminOrder;
            setOrders((p) =>
              p.some((x) => x.order_token === row.order_token) ? p : [row, ...p],
            );
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as AdminOrder;
            setOrders((p) =>
              p.map((x) => (x.order_token === row.order_token ? row : x)),
            );
          } else if (payload.eventType === "DELETE") {
            const old = payload.old as { id?: string };
            setOrders((p) => p.filter((x) => x.id !== old.id));
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservations" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as AdminReservation;
            setReservations((p) => (p.some((x) => x.id === row.id) ? p : [row, ...p]));
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as AdminReservation;
            setReservations((p) => p.map((x) => (x.id === row.id ? row : x)));
          } else if (payload.eventType === "DELETE") {
            const old = payload.old as { id?: string };
            setReservations((p) => p.filter((x) => x.id !== old.id));
          }
        },
      )
      .subscribe((s) => setLive(s === "SUBSCRIBED"));
    return () => {
      void supabase.removeChannel(ch);
    };
  }, []);

  async function call<T>(key: string, body: Record<string, unknown>) {
    setBusy(key);
    try {
      const res = await fetch("/api/admin/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data?.error || t("تعذّر تنفيذ الإجراء.", "Action failed."));
        return null;
      }
      return data as T;
    } catch {
      notify(t("خطأ في الاتصال.", "Network error."));
      return null;
    } finally {
      setBusy("");
    }
  }

  async function del(
    key: string,
    body: Record<string, unknown>,
    onDone: () => void,
  ) {
    if (confirmDel !== key) {
      setConfirmDel(key);
      window.setTimeout(() => setConfirmDel((c) => (c === key ? "" : c)), 3500);
      return;
    }
    setConfirmDel("");
    const r = await call<{ ok: boolean }>(key, body);
    if (r?.ok) {
      onDone();
      notify(t("تم الحذف نهائياً من Supabase.", "Deleted from Supabase."));
    }
  }

  async function setOrderStatus(token: string, status: string) {
    const r = await call<{ order: AdminOrder }>("o:" + token, {
      action: "order_status",
      orderToken: token,
      status,
    });
    if (r?.order)
      setOrders((p) => p.map((x) => (x.order_token === token ? r.order : x)));
  }

  async function setResStatus(id: string, status: string) {
    const r = await call<{ reservation: AdminReservation }>("r:" + id, {
      action: "reservation_status",
      id,
      status,
    });
    if (r?.reservation)
      setReservations((p) => p.map((x) => (x.id === id ? r.reservation : x)));
  }

  async function patchProduct(slug: string, patch: Record<string, unknown>) {
    const r = await call<{ product: AdminProduct }>("p:" + slug, {
      action: "product_update",
      slug,
      ...patch,
    });
    if (r?.product) {
      setProducts((p) => p.map((x) => (x.slug === slug ? r.product : x)));
      notify(t("تم الحفظ في Supabase.", "Saved to Supabase."));
      return true;
    }
    return false;
  }

  function openCreateProduct() {
    setPForm({
      slug: "",
      categorySlug: categories[0]?.slug ?? "signature-pizza",
      nameAr: "",
      nameEn: "",
      priceEgp: "150",
      ingredientsAr: "",
      ingredientsEn: "",
      notes: "",
      isAvailable: true,
      published: true,
      featured: false,
    });
    setModal({ kind: "product", mode: "create" });
  }

  function openEditProduct(p: AdminProduct) {
    const cur = Math.round(
      (p.confirmed_price_piastres ?? p.reference_price_piastres ?? 0) / 100,
    );
    setPForm({
      slug: p.slug,
      categorySlug: p.category_slug,
      nameAr: p.name_ar,
      nameEn: p.name_en,
      priceEgp: String(cur || 100),
      ingredientsAr: (p.ingredients_ar ?? []).join(", "),
      ingredientsEn: (p.ingredients_en ?? []).join(", "),
      notes: p.notes ?? "",
      isAvailable: p.is_available,
      published: p.published,
      featured: p.featured,
    });
    setModal({ kind: "product", mode: "edit", slug: p.slug });
  }

  async function submitProduct(e: React.FormEvent) {
    e.preventDefault();
    const priceEgp = Number.parseInt(pForm.priceEgp, 10);
    if (!Number.isFinite(priceEgp) || priceEgp < 1) {
      return notify(t("أدخل سعراً صحيحاً.", "Enter a valid price."));
    }
    const payload = {
      action: modal.kind === "product" && modal.mode === "edit" ? "product_update" : "product_create",
      slug: pForm.slug.trim().toLowerCase(),
      categorySlug: pForm.categorySlug,
      nameAr: pForm.nameAr.trim(),
      nameEn: pForm.nameEn.trim(),
      priceEgp,
      ingredientsAr: splitList(pForm.ingredientsAr),
      ingredientsEn: splitList(pForm.ingredientsEn),
      notes: pForm.notes.trim() || null,
      isAvailable: pForm.isAvailable,
      published: pForm.published,
      featured: pForm.featured,
    };
    const r = await call<{ product: AdminProduct }>("modal-product", payload);
    if (r?.product) {
      if (modal.kind === "product" && modal.mode === "edit") {
        setProducts((prev) =>
          prev.map((x) => (x.slug === r.product.slug ? r.product : x)),
        );
        notify(t("تم تعديل الصنف بنجاح.", "Product updated."));
      } else {
        setProducts((prev) => [r.product, ...prev]);
        notify(t("تمت إضافة الصنف الجديد إلى المنيو.", "New product added."));
      }
      setModal({ kind: "none" });
    }
  }

  function openCreateMedia() {
    setMForm({
      id: `media-${Date.now().toString(36)}`,
      kind: "photo",
      src: "",
      poster: "",
      titleAr: "",
      titleEn: "",
      captionAr: "",
      captionEn: "",
      category: "featured",
      sortOrder: String(media.length + 1),
      isPublished: true,
    });
    setModal({ kind: "media", mode: "create" });
  }

  function openEditMedia(m: AdminMedia) {
    setMForm({
      id: m.id,
      kind: m.kind,
      src: m.src,
      poster: m.poster ?? "",
      titleAr: m.title_ar,
      titleEn: m.title_en,
      captionAr: m.caption_ar ?? "",
      captionEn: m.caption_en ?? "",
      category: m.category ?? "featured",
      sortOrder: String(m.sort_order ?? 100),
      isPublished: m.is_published,
    });
    setModal({ kind: "media", mode: "edit", id: m.id });
  }

  async function submitMedia(e: React.FormEvent) {
    e.preventDefault();
    const isEdit = modal.kind === "media" && modal.mode === "edit";
    const r = await call<{ media: AdminMedia }>("modal-media", {
      action: isEdit ? "media_update" : "media_create",
      id: mForm.id.trim().toLowerCase(),
      kind: mForm.kind,
      src: mForm.src.trim(),
      poster: mForm.poster.trim() || null,
      titleAr: mForm.titleAr.trim(),
      titleEn: mForm.titleEn.trim(),
      captionAr: mForm.captionAr.trim() || null,
      captionEn: mForm.captionEn.trim() || null,
      category: mForm.category,
      sortOrder: Number.parseInt(mForm.sortOrder, 10) || 100,
      isPublished: mForm.isPublished,
    });
    if (r?.media) {
      if (isEdit) {
        setMedia((prev) =>
          prev.map((x) => (x.id === r.media.id ? r.media : x)),
        );
        notify(t("تم تحديث الوسيط.", "Media updated."));
      } else {
        setMedia((prev) => [...prev, r.media]);
        notify(t("تمت إضافة الصورة/الفيديو.", "Media added."));
      }
      setModal({ kind: "none" });
    }
  }

  function openCreateStaff() {
    setSForm({
      fullName: "",
      email: "",
      password: "",
      role: "kitchen",
      active: true,
    });
    setModal({ kind: "staff", mode: "create" });
  }

  function openEditStaff(u: AdminUser) {
    setSForm({
      fullName: u.full_name ?? u.email.split("@")[0],
      email: u.email,
      password: "",
      role: (u.role ?? "kitchen") as (typeof ROLES)[number],
      active: u.is_active ?? true,
    });
    setModal({ kind: "staff", mode: "edit", userId: u.user_id });
  }

  async function submitStaff(e: React.FormEvent) {
    e.preventDefault();
    const isEdit = modal.kind === "staff" && modal.mode === "edit";
    const r = await call<{ ok: boolean; users?: AdminUser[] }>(
      "modal-staff",
      isEdit
        ? {
            action: "staff_update",
            userId: modal.userId,
            fullName: sForm.fullName.trim(),
            email: sForm.email.trim().toLowerCase(),
            role: sForm.role,
            active: sForm.active,
            newPassword: sForm.password.trim() || undefined,
          }
        : {
            action: "staff_create",
            fullName: sForm.fullName.trim(),
            email: sForm.email.trim().toLowerCase(),
            password: sForm.password,
            role: sForm.role,
            active: sForm.active,
          },
    );
    if (r?.ok) {
      if (Array.isArray(r.users)) setUsers(r.users);
      notify(
        isEdit
          ? t("تم تحديث بيانات الموظف بنجاح.", "Staff member updated.")
          : t("تم إنشاء حساب الموظف الجديد بنجاح.", "Staff account created."),
      );
      setModal({ kind: "none" });
    }
  }

  const revenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== "cancelled")
        .reduce((s, o) => s + o.total_piastres, 0) / 100,
    [orders],
  );
  const statusCounts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const o of orders) m[o.status] = (m[o.status] ?? 0) + 1;
    return m;
  }, [orders]);
  const last7 = useMemo(() => {
    const days: { key: string; label: string; n: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({
        key,
        label: new Intl.DateTimeFormat(isAr ? "ar-EG" : "en-GB", {
          weekday: "short",
        }).format(d),
        n: 0,
      });
    }
    for (const o of orders) {
      const k = o.created_at.slice(0, 10);
      const day = days.find((d) => d.key === k);
      if (day) day.n++;
    }
    return days;
  }, [orders, isAr]);
  const maxDay = Math.max(1, ...last7.map((d) => d.n));
  const maxStatus = Math.max(1, ...Object.values(statusCounts), 1);

  const filteredProducts = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    return products.filter(
      (p) =>
        (menuCat === "all" || p.category_slug === menuCat) &&
        (!q ||
          p.name_ar.toLowerCase().includes(q) ||
          p.name_en.toLowerCase().includes(q) ||
          p.slug.includes(q)),
    );
  }, [products, menuQuery, menuCat]);
  const visibleOrders = useMemo(
    () => orders.filter((o) => orderFilter === "all" || o.status === orderFilter),
    [orders, orderFilter],
  );

  const statusLabel: Record<string, string> = {
    new: t("جديد", "New"),
    accepted: t("مقبول", "Accepted"),
    preparing: t("قيد التحضير", "Preparing"),
    ready: t("جاهز", "Ready"),
    out_for_delivery: t("في الطريق", "Out for delivery"),
    completed: t("مكتمل", "Completed"),
    cancelled: t("ملغي", "Cancelled"),
  };
  const roleLabel: Record<string, string> = {
    admin: t("أدمن", "Admin"),
    owner: t("مالك", "Owner"),
    manager: t("مدير", "Manager"),
    kitchen: t("مطبخ", "Kitchen"),
  };

  function downloadCsv(
    filename: string,
    headers: string[],
    rows: (string | number | null | undefined)[][],
  ) {
    const esc = (v: string | number | null | undefined) => {
      const s = String(v ?? "").replace(/"/g, '""');
      return `"${s}"`;
    };
    const csv =
      "\uFEFF" +
      [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join(
        "\r\n",
      );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify(t("تم تصدير ملف CSV بنجاح.", "CSV exported successfully."));
  }

  function exportOrdersCsv() {
    downloadCsv(
      `parmejano-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Token", "Status", "Method", "Payment", "Subtotal EGP", "Fee EGP", "Total EGP", "Items", "Created"],
      visibleOrders.map((o) => [
        o.order_token.slice(0, 8).toUpperCase(),
        o.status,
        o.method,
        o.payment_method,
        o.subtotal_piastres / 100,
        o.fee_piastres / 100,
        o.total_piastres / 100,
        itemsSummary(o.items),
        o.created_at,
      ]),
    );
  }

  function exportReservationsCsv() {
    downloadCsv(
      `parmejano-reservations-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Reference", "Guest", "Phone", "Date", "Time", "Party", "Seating", "Occasion", "Status", "Notes"],
      reservations.map((r) => [
        r.reference_code,
        r.guest_name,
        r.guest_phone,
        r.reservation_date,
        r.reservation_time,
        r.party_size,
        r.seating,
        r.occasion,
        r.status,
        r.notes ?? "",
      ]),
    );
  }

  const tabs: { id: Tab; label: string; n?: number }[] = [
    { id: "overview", label: t("نظرة عامة", "Overview") },
    { id: "orders", label: t("الطلبات", "Orders"), n: orders.length },
    { id: "reservations", label: t("الحجوزات", "Reservations"), n: reservations.length },
    { id: "menu", label: t("الأصناف والأسعار", "Products & prices"), n: products.length },
    { id: "team", label: t("المستخدمون والموظفون", "Users & staff"), n: users.length },
    { id: "reviews", label: t("⭐ التقييمات", "⭐ Reviews"), n: reviews.length },
    { id: "messages", label: t("الرسائل", "Messages"), n: messages.length },
    { id: "media", label: t("الصور والفيديوهات", "Media"), n: media.length },
    { id: "settings", label: t("إعدادات المطعم", "Settings") },
  ];

  const DelBtn = ({
    k,
    body,
    done,
  }: {
    k: string;
    body: Record<string, unknown>;
    done: () => void;
  }) => (
    <button
      type="button"
      className={`ad-btn ad-btn--danger ${confirmDel === k ? "is-confirm" : ""}`}
      disabled={busy === k}
      onClick={() => del(k, body, done)}
    >
      {confirmDel === k ? t("تأكيد الحذف؟", "Confirm?") : t("حذف", "Delete")}
    </button>
  );

  return (
    <main id="main" className="wrap staff-page ad-page">
      <motion.header
        className="sp-hero ad-hero"
        data-role="admin"
        initial={reduced ? false : { opacity: 0, y: 22 }}
        animate={reduced ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="sp-hero-glow" aria-hidden="true" />
        <div className="sp-hero-grain" aria-hidden="true" />
        <div className="sp-hero-top">
          <div className="sp-hero-id">
            {/* eslint-disable-next-line @next/next/no-img-element -- local optimized avatar */}
            <img
              className="sp-avatar sp-avatar-img"
              src="/media/admin/ahmed-mahmoud.webp"
              alt={admin.name}
              width={72}
              height={72}
            />
            <div>
              <p className="sp-hello">{t("لوحة الأدمن · تحكم كامل (إضافة · تعديل · حذف)", "Admin console · full CRUD control")}</p>
              <h1>{admin.name}</h1>
              <div className="sp-hero-meta">
                <span className="staff-role-pill" data-role="owner">
                  {roleLabel.admin}
                </span>
                <span className={`sp-live ${live ? "is-live" : ""}`}>
                  <i aria-hidden="true" />
                  {live ? t("متصل لحظياً", "Live sync") : t("جاري الاتصال...", "Connecting...")}
                </span>
              </div>
            </div>
          </div>
          <div className="sp-hero-actions">
            <Link href={`${root}/staff`} className="sp-btn sp-btn--butter">
              {t("شاشة الموظفين", "Staff board")}
            </Link>
            <form action={`/auth/signout?locale=${locale}&to=admin`} method="post" style={{ margin: 0 }}>
              <button type="submit" className="sp-btn sp-btn--ghost">
                {t("تسجيل خروج", "Sign out")}
              </button>
            </form>
          </div>
        </div>
        <div className="sp-kpis ad-kpis">
          {[
            { v: revenue, l: t("إجمالي المبيعات (ج.م)", "Total sales (EGP)"), tone: "butter" },
            { v: orders.length, l: t("الطلبات", "Orders"), tone: "tomato" },
            { v: reservations.length, l: t("الحجوزات", "Reservations"), tone: "basil" },
            { v: users.length, l: t("حسابات مسجّلة", "Registered accounts"), tone: "paper" },
          ].map((k) => (
            <div key={k.l} className="sp-kpi" data-tone={k.tone}>
              <CountUp value={k.v} />
              <span>{k.l}</span>
            </div>
          ))}
        </div>
      </motion.header>

      {toast ? (
        <div className="staff-toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}

      <div className="sp-tabs" role="tablist">
        {tabs.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={tab === x.id}
            className={`sp-tab ${tab === x.id ? "is-active" : ""}`}
            onClick={() => setTab(x.id)}
          >
            {tab === x.id ? (
              reduced ? (
                <span className="sp-tab-pill" aria-hidden="true" />
              ) : (
                <motion.span
                  layoutId="ad-tab-pill"
                  className="sp-tab-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )
            ) : null}
            <span className="sp-tab-label">{x.label}</span>
            {x.n !== undefined ? <bdi className="sp-tab-count">{x.n}</bdi> : null}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={tab}
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={reduced ? undefined : { opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* OVERVIEW */}
          {tab === "overview" ? (
            <div className="ad-grid">
              <div className="ad-card">
                <h2>{t("الطلبات آخر 7 أيام", "Orders — last 7 days")}</h2>
                <div className="ad-bars">
                  {last7.map((d) => (
                    <div key={d.key} className="ad-bar-col">
                      <span className="ad-bar-n">{d.n}</span>
                      <div className="ad-bar" style={{ height: `${(d.n / maxDay) * 100}%` }} />
                      <span className="ad-bar-l">{d.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="ad-card">
                <h2>{t("توزيع حالات الطلبات", "Order status mix")}</h2>
                <ul className="ad-hbars">
                  {orderStatuses.map((s) => (
                    <li key={s}>
                      <span>{statusLabel[s]}</span>
                      <div>
                        <i
                          data-status={s}
                          style={{ width: `${((statusCounts[s] ?? 0) / maxStatus) * 100}%` }}
                        />
                      </div>
                      <b>{statusCounts[s] ?? 0}</b>
                    </li>
                  ))}
                </ul>
              </div>
              <BestSellersCard
                locale={locale}
                orders={orders}
                products={products}
                initialRows={initialBestSellers}
                limit={10}
              />
              <div className="ad-card ad-card--wide">
                <h2>{t("محتويات قاعدة البيانات", "Database contents")}</h2>
                <div className="ad-tables">
                  {[
                    ["orders", orders.length],
                    ["reservations", reservations.length],
                    ["products", products.length],
                    ["categories", counts.categories],
                    ["toppings", counts.toppings],
                    ["media_assets", media.length],
                    ["contact_messages", messages.length],
                    ["staff_members", users.filter((u) => u.role).length],
                    ["auth.users", users.length],
                    ["opening_hours", counts.openingHours],
                  ].map(([name, n]) => (
                    <div key={name as string} className="ad-table-chip">
                      <code>{name}</code>
                      <b>{n}</b>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* ORDERS */}
          {tab === "orders" ? (
            <>
              <div className="staff-filters" role="group">
                {["all", ...orderStatuses].map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={orderFilter === s}
                    className="staff-filter-btn"
                    onClick={() => setOrderFilter(s)}
                  >
                    {orderFilter === s ? <span className="staff-filter-pill" aria-hidden="true" /> : null}
                    <span className="staff-filter-label">
                      {s === "all" ? t("الكل", "All") : statusLabel[s]}{" "}
                      <bdi className="staff-filter-count">
                        {s === "all" ? orders.length : (statusCounts[s] ?? 0)}
                      </bdi>
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  className="ad-btn ad-btn--primary"
                  onClick={exportOrdersCsv}
                  disabled={visibleOrders.length === 0}
                >
                  {t("⬇ تصدير CSV", "⬇ Export CSV")}
                </button>
              </div>
              <div className="ad-scroll">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>{t("الأصناف", "Items")}</th>
                      <th>{t("الاستلام", "Method")}</th>
                      <th>{t("الدفع", "Payment")}</th>
                      <th>{t("الإجمالي", "Total")}</th>
                      <th>{t("الحالة", "Status")}</th>
                      <th>{t("التاريخ", "Date")}</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {visibleOrders.map((o) => (
                      <tr key={o.order_token}>
                        <td dir="ltr"><code>{o.order_token.slice(0, 8).toUpperCase()}</code></td>
                        <td className="ad-wrap">{itemsSummary(o.items)}</td>
                        <td>{o.method}</td>
                        <td>{o.payment_method}</td>
                        <td dir="ltr"><b>{o.total_piastres / 100}</b></td>
                        <td>
                          <select
                            className="ad-select"
                            value={o.status}
                            disabled={busy === "o:" + o.order_token}
                            onChange={(e) => setOrderStatus(o.order_token, e.target.value)}
                          >
                            {orderStatuses.map((s) => (
                              <option key={s} value={s}>{statusLabel[s]}</option>
                            ))}
                          </select>
                        </td>
                        <td>{stamp(o.created_at, isAr)}</td>
                        <td className="ad-actions">
                          <Link className="ad-btn" href={`${root}/order/${o.order_token}`}>
                            {t("إيصال", "Receipt")}
                          </Link>
                          <DelBtn
                            k={"od:" + o.order_token}
                            body={{ action: "order_delete", orderToken: o.order_token }}
                            done={() => setOrders((p) => p.filter((x) => x.order_token !== o.order_token))}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {visibleOrders.length === 0 ? <p className="ad-empty">{t("لا توجد طلبات.", "No orders.")}</p> : null}
              </div>
            </>
          ) : null}

          {/* RESERVATIONS */}
          {tab === "reservations" ? (
            <>
              <div className="staff-menu-toolbar">
                <button
                  type="button"
                  className="ad-btn ad-btn--primary"
                  onClick={exportReservationsCsv}
                  disabled={reservations.length === 0}
                >
                  {t("⬇ تصدير الحجوزات CSV", "⬇ Export Reservations CSV")}
                </button>
              </div>
              <div className="ad-scroll">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>{t("المرجع", "Ref")}</th>
                      <th>{t("الضيف", "Guest")}</th>
                      <th>{t("الموعد", "When")}</th>
                      <th>{t("الأفراد", "Party")}</th>
                      <th>{t("الجلسة / المناسبة", "Seating / occasion")}</th>
                      <th>{t("الحالة", "Status")}</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r) => (
                      <tr key={r.id}>
                        <td dir="ltr"><code>{r.reference_code}</code></td>
                        <td>
                          <b>{r.guest_name}</b>
                          <br />
                          <a href={`tel:${r.guest_phone}`} dir="ltr">{r.guest_phone}</a>
                        </td>
                        <td dir="ltr">{r.reservation_date} {r.reservation_time}</td>
                        <td>{r.party_size}</td>
                        <td>{r.seating} · {r.occasion}{r.notes ? <><br /><i>{r.notes}</i></> : null}</td>
                        <td>
                          <select
                            className="ad-select"
                            value={r.status}
                            disabled={busy === "r:" + r.id}
                            onChange={(e) => setResStatus(r.id, e.target.value)}
                          >
                            <option value="pending">{t("قيد المراجعة", "Pending")}</option>
                            <option value="confirmed">{t("مؤكد", "Confirmed")}</option>
                            <option value="cancelled">{t("ملغي", "Cancelled")}</option>
                          </select>
                        </td>
                        <td className="ad-actions">
                          <DelBtn
                            k={"rd:" + r.id}
                            body={{ action: "reservation_delete", id: r.id }}
                            done={() => setReservations((p) => p.filter((x) => x.id !== r.id))}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {reservations.length === 0 ? <p className="ad-empty">{t("لا توجد حجوزات.", "No reservations.")}</p> : null}
              </div>
            </>
          ) : null}

          {/* MENU (FULL CRUD) */}
          {tab === "menu" ? (
            <>
              <div className="staff-menu-toolbar">
                <input
                  type="search"
                  className="staff-menu-search"
                  placeholder={t("ابحث عن صنف...", "Search products...")}
                  value={menuQuery}
                  onChange={(e) => setMenuQuery(e.target.value)}
                />
                <div className="ad-toolbar-group">
                  <select className="ad-select" value={menuCat} onChange={(e) => setMenuCat(e.target.value)}>
                    <option value="all">{t("كل الأقسام", "All categories")}</option>
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {isAr ? c.name_ar : c.name_en}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="ad-btn ad-btn--primary"
                    onClick={openCreateProduct}
                  >
                    {t("+ إضافة صنف جديد", "+ Add product")}
                  </button>
                </div>
              </div>
              <div className="staff-menu-list">
                {filteredProducts.map((p) => {
                  const cur = Math.round((p.confirmed_price_piastres ?? p.reference_price_piastres ?? 0) / 100);
                  const draft = priceDraft[p.slug] ?? String(cur);
                  const rowBusy = busy === "p:" + p.slug;
                  return (
                    <div key={p.slug} className={`staff-menu-row ${!p.is_available || !p.published ? "is-soldout" : ""}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- small thumb */}
                      <img className="sp-menu-thumb" src={parmejanoImageFor(p.slug, p.category_slug)} alt="" width={56} height={56} loading="lazy" />
                      <div className="staff-menu-info">
                        <strong>{isAr ? p.name_ar : p.name_en}</strong>
                        <span>{isAr ? p.name_en : p.name_ar} · <code>{p.category_slug}</code></span>
                      </div>
                      <div className="staff-menu-controls">
                        <div className="staff-price-edit">
                          <input
                            type="number"
                            min={1}
                            max={10000}
                            dir="ltr"
                            aria-label={`${p.name_en} price`}
                            value={draft}
                            onChange={(e) => setPriceDraft((s) => ({ ...s, [p.slug]: e.target.value }))}
                          />
                          <span>{t("ج.م", "EGP")}</span>
                          {draft !== String(cur) ? (
                            <button
                              type="button"
                              className="staff-price-save"
                              disabled={rowBusy}
                              onClick={async () => {
                                const n = Number.parseInt(draft, 10);
                                if (!Number.isFinite(n) || n < 1) return notify(t("سعر غير صالح.", "Invalid price."));
                                if (await patchProduct(p.slug, { priceEgp: n }))
                                  setPriceDraft((s) => {
                                    const c = { ...s };
                                    delete c[p.slug];
                                    return c;
                                  });
                              }}
                            >
                              {t("حفظ", "Save")}
                            </button>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          className={`staff-avail-toggle ${p.is_available ? "is-on" : "is-off"}`}
                          disabled={rowBusy}
                          onClick={() => patchProduct(p.slug, { isAvailable: !p.is_available })}
                        >
                          {p.is_available ? t("● متاح", "● Available") : t("✕ خلص", "✕ Sold out")}
                        </button>
                        <button
                          type="button"
                          className={`staff-avail-toggle ${p.published ? "is-on" : "is-off"}`}
                          disabled={rowBusy}
                          onClick={() => patchProduct(p.slug, { published: !p.published })}
                        >
                          {p.published ? t("منشور", "Live") : t("مخفي", "Hidden")}
                        </button>
                        <button
                          type="button"
                          className={`staff-avail-toggle ${p.featured ? "is-on" : "is-off"}`}
                          disabled={rowBusy}
                          onClick={() => patchProduct(p.slug, { featured: !p.featured })}
                        >
                          {p.featured ? "★" : "☆"}
                        </button>
                        <button
                          type="button"
                          className="ad-btn"
                          onClick={() => openEditProduct(p)}
                        >
                          {t("تعديل", "Edit")}
                        </button>
                        <DelBtn
                          k={"pd:" + p.slug}
                          body={{ action: "product_delete", slug: p.slug }}
                          done={() => setProducts((prev) => prev.filter((x) => x.slug !== p.slug))}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}

          {/* TEAM & USERS (FULL CRUD) */}
          {tab === "team" ? (
            <>
              <div className="staff-menu-toolbar">
                <span className="staff-role-hint">
                  {t(
                    "إضافة موظف جديد، تعديل بيانات الأونر أو المطبخ أو تغيير كلمة المرور، أو حذف حساب.",
                    "Create staff accounts, edit Owner/Kitchen profiles & passwords, or delete users.",
                  )}
                </span>
                <button
                  type="button"
                  className="ad-btn ad-btn--primary"
                  onClick={openCreateStaff}
                >
                  {t("+ إضافة موظف جديد", "+ Add staff")}
                </button>
              </div>
              <div className="ad-scroll">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>{t("الحساب", "Account")}</th>
                      <th>{t("الدور", "Role")}</th>
                      <th>{t("الحالة", "Status")}</th>
                      <th>{t("تاريخ التسجيل", "Registered")}</th>
                      <th>{t("آخر دخول", "Last sign-in")}</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => {
                      const self = u.email === admin.email;
                      return (
                        <tr key={u.user_id}>
                          <td>
                            <b>{u.full_name ?? t("عميل / بدون دور", "Customer / no role")}</b>
                            <br />
                            <span dir="ltr">{u.email}</span>
                          </td>
                          <td>
                            <span className="staff-role-pill" data-role={u.role ?? "kitchen"}>
                              {u.role ? roleLabel[u.role] : t("بدون دور", "No role")}
                            </span>
                          </td>
                          <td>
                            <span className={`staff-avail-toggle ${u.is_active ? "is-on" : "is-off"}`}>
                              {u.is_active ? t("● نشط", "● Active") : t("موقوف", "Disabled")}
                            </span>
                          </td>
                          <td>{stamp(u.created_at, isAr)}</td>
                          <td>{stamp(u.last_sign_in_at, isAr)}</td>
                          <td className="ad-actions">
                            <button
                              type="button"
                              className="ad-btn"
                              onClick={() => openEditStaff(u)}
                            >
                              {t("تعديل", "Edit")}
                            </button>
                            {self ? (
                              <span className="ad-you">{t("أنت", "You")}</span>
                            ) : (
                              <DelBtn
                                k={"ud:" + u.user_id}
                                body={{ action: "staff_delete", userId: u.user_id }}
                                done={() =>
                                  setUsers((p) => p.filter((x) => x.user_id !== u.user_id))
                                }
                              />
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}

          {/* REVIEWS */}
          {tab === "reviews" ? (
            reviews.length === 0 ? (
              <div className="empty-cart staff-empty">
                <h2>{t("لا توجد تقييمات حتى الآن", "No customer reviews yet")}</h2>
                <p>
                  {t(
                    "بمجرد ما أي طلب يكتمل والعميل يقيّمه من صفحة الإيصال، بيظهر هنا وتقدر تظهره أو تخفيه من الصفحة الرئيسية.",
                    "Once an order is completed and rated on the receipt page, it shows up here to publish or hide on the homepage.",
                  )}
                </p>
              </div>
            ) : (
              <ul className="staff-grid">
                {reviews.map((rev) => (
                  <li key={rev.id} className="staff-card">
                    <div className="staff-card-top">
                      <div>
                        <strong>{rev.guest_name}</strong>
                        <span className="staff-method" dir="ltr">
                          #{rev.order_token.slice(0, 8).toUpperCase()}
                        </span>
                      </div>
                      <span className="rv-stars-inline" aria-label={`${rev.rating}/5`}>
                        {"★".repeat(rev.rating)}
                        {"☆".repeat(5 - rev.rating)}
                      </span>
                    </div>
                    <p className="staff-msg-body">
                      {rev.comment || t("تقييم بدون تعليق.", "Rated without comment.")}
                    </p>
                    <div className="staff-actions">
                      <button
                        type="button"
                        className={`staff-avail-toggle ${rev.is_published ? "is-on" : "is-off"}`}
                        disabled={busy === "rv:" + rev.id}
                        onClick={async () => {
                          const r = await call<{ review: AdminReview }>("rv:" + rev.id, {
                            action: "review_toggle",
                            id: rev.id,
                            isPublished: !rev.is_published,
                          });
                          if (r?.review) {
                            setReviews((p) => p.map((x) => (x.id === rev.id ? r.review : x)));
                            notify(t("تم تحديث حالة التقييم.", "Review visibility updated."));
                          }
                        }}
                      >
                        {rev.is_published ? t("● منشور بالهوم", "● Shown on home") : t("مخفي", "Hidden")}
                      </button>
                      <DelBtn
                        k={"rvd:" + rev.id}
                        body={{ action: "review_delete", id: rev.id }}
                        done={() => setReviews((p) => p.filter((x) => x.id !== rev.id))}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : null}

          {/* SETTINGS */}
          {tab === "settings" ? (
            <form
              className="ad-card ad-settings-form"
              onSubmit={async (e) => {
                e.preventDefault();
                const r = await call<{ ok: boolean }>("settings-save", {
                  action: "settings_update",
                  ...settingsForm,
                  zoneAFeeEgp: Number(settingsForm.zoneAFeeEgp) || 0,
                  zoneBFeeEgp: Number(settingsForm.zoneBFeeEgp) || 0,
                });
                if (r?.ok) {
                  notify(
                    t(
                      "تم حفظ إعدادات المطعم وتحديث الموقع بنجاح!",
                      "Restaurant settings saved and published!",
                    ),
                  );
                }
              }}
            >
              <h2>{t("مواعيد العمل وبيانات التواصل", "Opening hours & branch info")}</h2>
              <div className="ad-form-grid">
                <label className="ad-field">
                  <span>{t("وقت الفتح (24 ساعة)", "Open time (24h)")}</span>
                  <input
                    dir="ltr"
                    required
                    value={settingsForm.reportedOpen}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, reportedOpen: e.target.value }))}
                  />
                </label>
                <label className="ad-field">
                  <span>{t("وقت الإغلاق (24 ساعة)", "Close time (24h)")}</span>
                  <input
                    dir="ltr"
                    required
                    value={settingsForm.reportedClose}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, reportedClose: e.target.value }))}
                  />
                </label>
                <label className="ad-field ad-field--wide">
                  <span>{t("نص المواعيد بالعربي", "Hours label (Arabic)")}</span>
                  <input
                    required
                    value={settingsForm.reportedLabelAr}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, reportedLabelAr: e.target.value }))}
                  />
                </label>
                <label className="ad-field ad-field--wide">
                  <span>{t("نص المواعيد بالإنجليزي", "Hours label (English)")}</span>
                  <input
                    dir="ltr"
                    required
                    value={settingsForm.reportedLabelEn}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, reportedLabelEn: e.target.value }))}
                  />
                </label>
                <label className="ad-field">
                  <span>{t("رقم الهاتف", "Phone number")}</span>
                  <input
                    dir="ltr"
                    required
                    value={settingsForm.phoneLocal}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, phoneLocal: e.target.value }))}
                  />
                </label>
                <label className="ad-field">
                  <span>{t("عنوان الفرع", "Branch address")}</span>
                  <input
                    required
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, address: e.target.value }))}
                  />
                </label>
              </div>

              <h2 style={{ marginTop: "0.75rem" }}>
                {t("رسوم التوصيل ومناطق الخدمة", "Delivery fees & zones")}
              </h2>
              <div className="ad-form-grid">
                <label className="ad-field">
                  <span>{t("رسوم منطقة أ (ج.م)", "Zone A fee (EGP)")}</span>
                  <input
                    dir="ltr"
                    type="number"
                    min={0}
                    max={1000}
                    required
                    value={settingsForm.zoneAFeeEgp}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, zoneAFeeEgp: Number(e.target.value) }))
                    }
                  />
                </label>
                <label className="ad-field">
                  <span>{t("رسوم منطقة ب (ج.م)", "Zone B fee (EGP)")}</span>
                  <input
                    dir="ltr"
                    type="number"
                    min={0}
                    max={1000}
                    required
                    value={settingsForm.zoneBFeeEgp}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, zoneBFeeEgp: Number(e.target.value) }))
                    }
                  />
                </label>
                <label className="ad-field">
                  <span>{t("اسم منطقة أ (عربي)", "Zone A label (AR)")}</span>
                  <input
                    required
                    value={settingsForm.zoneALabelAr}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, zoneALabelAr: e.target.value }))}
                  />
                </label>
                <label className="ad-field">
                  <span>{t("اسم منطقة أ (إنجليزي)", "Zone A label (EN)")}</span>
                  <input
                    dir="ltr"
                    required
                    value={settingsForm.zoneALabelEn}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, zoneALabelEn: e.target.value }))}
                  />
                </label>
                <label className="ad-field">
                  <span>{t("اسم منطقة ب (عربي)", "Zone B label (AR)")}</span>
                  <input
                    required
                    value={settingsForm.zoneBLabelAr}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, zoneBLabelAr: e.target.value }))}
                  />
                </label>
                <label className="ad-field">
                  <span>{t("اسم منطقة ب (إنجليزي)", "Zone B label (EN)")}</span>
                  <input
                    dir="ltr"
                    required
                    value={settingsForm.zoneBLabelEn}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, zoneBLabelEn: e.target.value }))}
                  />
                </label>
              </div>
              <div className="ad-check-row">
                <label>
                  <input
                    type="checkbox"
                    checked={settingsForm.deliveryEnabled}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, deliveryEnabled: e.target.checked }))
                    }
                  />
                  {t("تفعيل خدمة التوصيل", "Delivery enabled")}
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={settingsForm.pickupEnabled}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, pickupEnabled: e.target.checked }))
                    }
                  />
                  {t("تفعيل الاستلام من الفرع", "Pickup enabled")}
                </label>
              </div>
              <div className="ad-modal-foot">
                <button
                  type="submit"
                  className="ad-btn ad-btn--primary"
                  disabled={busy === "settings-save"}
                >
                  {busy === "settings-save"
                    ? t("جاري الحفظ...", "Saving...")
                    : t("حفظ إعدادات المطعم", "Save restaurant settings")}
                </button>
              </div>
            </form>
          ) : null}

          {/* MESSAGES */}
          {tab === "messages" ? (
            messages.length === 0 ? (
              <p className="ad-empty">{t("لا توجد رسائل.", "No messages.")}</p>
            ) : (
              <ul className="staff-grid">
                {messages.map((m) => (
                  <li key={m.id} className="staff-card">
                    <div className="staff-card-top">
                      <div>
                        <strong>{m.name}</strong>
                        <span className="staff-method" dir="ltr"><a href={`tel:${m.phone}`}>{m.phone}</a></span>
                      </div>
                      <span className="staff-time-meta">{stamp(m.created_at, isAr)}</span>
                    </div>
                    <p className="staff-msg-body">{m.message}</p>
                    <div className="staff-actions">
                      <DelBtn
                        k={"md:" + m.id}
                        body={{ action: "message_delete", id: m.id }}
                        done={() => setMessages((p) => p.filter((x) => x.id !== m.id))}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : null}

          {/* MEDIA (FULL CRUD) */}
          {tab === "media" ? (
            <>
              <div className="staff-menu-toolbar">
                <span className="staff-role-hint">
                  {t(
                    "إضافة صور أو فيديوهات جديدة، تعديل العناوين والترتيب، أو إخفاء/حذف أي عنصر.",
                    "Add new photos or videos, edit titles & sort order, or hide/delete any asset.",
                  )}
                </span>
                <button
                  type="button"
                  className="ad-btn ad-btn--primary"
                  onClick={openCreateMedia}
                >
                  {t("+ إضافة صورة / فيديو", "+ Add media")}
                </button>
              </div>
              <div className="ad-media">
                {media.map((m) => (
                  <figure key={m.id} className={`ad-media-item ${m.is_published ? "" : "is-off"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                    <img src={m.kind === "video" ? (m.poster ?? m.src) : m.src} alt="" loading="lazy" />
                    <figcaption>
                      <div>
                        <span>{m.kind === "video" ? "▶" : "▣"}</span>{" "}
                        {isAr ? m.title_ar : m.title_en}
                      </div>
                      <div className="ad-media-actions">
                        <button
                          type="button"
                          className="ad-btn"
                          onClick={() => openEditMedia(m)}
                        >
                          {t("تعديل", "Edit")}
                        </button>
                        <DelBtn
                          k={"med:" + m.id}
                          body={{ action: "media_delete", id: m.id }}
                          done={() => setMedia((prev) => prev.filter((x) => x.id !== m.id))}
                        />
                      </div>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </>
          ) : null}
        </motion.section>
      </AnimatePresence>

      {/* ANIMATED CRUD MODALS */}
      <AnimatePresence>
        {modal.kind !== "none" ? (
          <motion.div
            className="ad-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModal({ kind: "none" })}
          >
            <motion.div
              className="ad-modal"
              role="dialog"
              aria-modal="true"
              initial={reduced ? false : { opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ad-modal-head">
                <h2>
                  {modal.kind === "product"
                    ? modal.mode === "edit"
                      ? t("تعديل صنف في المنيو", "Edit product")
                      : t("إضافة صنف جديد", "Add new product")
                    : modal.kind === "media"
                      ? modal.mode === "edit"
                        ? t("تعديل صورة / فيديو", "Edit media")
                        : t("إضافة صورة / فيديو جديد", "Add media asset")
                      : modal.mode === "edit"
                        ? t("تعديل بيانات الموظف", "Edit staff member")
                        : t("إضافة موظف جديد", "Add new staff member")}
                </h2>
                <button
                  type="button"
                  className="ad-btn"
                  onClick={() => setModal({ kind: "none" })}
                  aria-label={t("إغلاق", "Close")}
                >
                  ✕
                </button>
              </div>

              {modal.kind === "product" ? (
                <form className="ad-modal-form" onSubmit={submitProduct}>
                  <div className="ad-form-grid">
                    <label className="ad-field">
                      <span>{t("المعرّف (slug بالإنجليزية)", "Slug (lowercase)")}</span>
                      <input
                        dir="ltr"
                        required
                        disabled={modal.mode === "edit"}
                        pattern="[a-z0-9-]+"
                        placeholder="truffle-pizza"
                        value={pForm.slug}
                        onChange={(e) => setPForm((s) => ({ ...s, slug: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field">
                      <span>{t("القسم", "Category")}</span>
                      <select
                        value={pForm.categorySlug}
                        onChange={(e) => setPForm((s) => ({ ...s, categorySlug: e.target.value }))}
                      >
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {isAr ? c.name_ar : c.name_en}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="ad-field">
                      <span>{t("الاسم بالعربي", "Arabic name")}</span>
                      <input
                        required
                        value={pForm.nameAr}
                        onChange={(e) => setPForm((s) => ({ ...s, nameAr: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field">
                      <span>{t("الاسم بالإنجليزي", "English name")}</span>
                      <input
                        dir="ltr"
                        required
                        value={pForm.nameEn}
                        onChange={(e) => setPForm((s) => ({ ...s, nameEn: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field">
                      <span>{t("السعر (ج.م)", "Price (EGP)")}</span>
                      <input
                        dir="ltr"
                        type="number"
                        min={1}
                        max={10000}
                        required
                        value={pForm.priceEgp}
                        onChange={(e) => setPForm((s) => ({ ...s, priceEgp: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field">
                      <span>{t("ملاحظات (اختياري)", "Notes (optional)")}</span>
                      <input
                        value={pForm.notes}
                        onChange={(e) => setPForm((s) => ({ ...s, notes: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field ad-field--wide">
                      <span>{t("المكوّنات بالعربي (افصل بفاصلة)", "Arabic ingredients (comma-separated)")}</span>
                      <textarea
                        rows={2}
                        value={pForm.ingredientsAr}
                        onChange={(e) => setPForm((s) => ({ ...s, ingredientsAr: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field ad-field--wide">
                      <span>{t("المكوّنات بالإنجليزي (افصل بفاصلة)", "English ingredients (comma-separated)")}</span>
                      <textarea
                        dir="ltr"
                        rows={2}
                        value={pForm.ingredientsEn}
                        onChange={(e) => setPForm((s) => ({ ...s, ingredientsEn: e.target.value }))}
                      />
                    </label>
                  </div>
                  <div className="ad-check-row">
                    <label><input type="checkbox" checked={pForm.isAvailable} onChange={(e) => setPForm((s) => ({ ...s, isAvailable: e.target.checked }))} /> {t("متاح للطلب", "Available")}</label>
                    <label><input type="checkbox" checked={pForm.published} onChange={(e) => setPForm((s) => ({ ...s, published: e.target.checked }))} /> {t("منشور في المنيو", "Published")}</label>
                    <label><input type="checkbox" checked={pForm.featured} onChange={(e) => setPForm((s) => ({ ...s, featured: e.target.checked }))} /> {t("مميز (★)", "Featured (★)")}</label>
                  </div>
                  <div className="ad-modal-foot">
                    <button type="submit" className="ad-btn ad-btn--primary" disabled={busy === "modal-product"}>
                      {t("حفظ الصنف", "Save product")}
                    </button>
                    <button type="button" className="ad-btn" onClick={() => setModal({ kind: "none" })}>
                      {t("إلغاء", "Cancel")}
                    </button>
                  </div>
                </form>
              ) : null}

              {modal.kind === "media" ? (
                <form className="ad-modal-form" onSubmit={submitMedia}>
                  <div className="ad-form-grid">
                    <label className="ad-field">
                      <span>ID</span>
                      <input
                        dir="ltr"
                        required
                        disabled={modal.mode === "edit"}
                        pattern="[a-z0-9-_]+"
                        value={mForm.id}
                        onChange={(e) => setMForm((s) => ({ ...s, id: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field">
                      <span>{t("النوع", "Kind")}</span>
                      <select
                        value={mForm.kind}
                        onChange={(e) => setMForm((s) => ({ ...s, kind: e.target.value as "photo" | "video" }))}
                      >
                        <option value="photo">{t("صورة", "Photo")}</option>
                        <option value="video">{t("فيديو", "Video")}</option>
                      </select>
                    </label>
                    <label className="ad-field ad-field--wide">
                      <span>{t("مسار / رابط الملف", "Source path or URL")}</span>
                      <input
                        dir="ltr"
                        required
                        placeholder="/media/parmejano/photos/photo-01.jpg"
                        value={mForm.src}
                        onChange={(e) => setMForm((s) => ({ ...s, src: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field ad-field--wide">
                      <span>{t("صورة الغلاف (للفيديو فقط - اختياري)", "Poster image (video only)")}</span>
                      <input
                        dir="ltr"
                        value={mForm.poster}
                        onChange={(e) => setMForm((s) => ({ ...s, poster: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field">
                      <span>{t("العنوان بالعربي", "Arabic title")}</span>
                      <input
                        required
                        value={mForm.titleAr}
                        onChange={(e) => setMForm((s) => ({ ...s, titleAr: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field">
                      <span>{t("العنوان بالإنجليزي", "English title")}</span>
                      <input
                        dir="ltr"
                        required
                        value={mForm.titleEn}
                        onChange={(e) => setMForm((s) => ({ ...s, titleEn: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field">
                      <span>{t("التصنيف", "Category")}</span>
                      <select
                        value={mForm.category}
                        onChange={(e) => setMForm((s) => ({ ...s, category: e.target.value as (typeof MEDIA_CATS)[number] }))}
                      >
                        {MEDIA_CATS.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label className="ad-field">
                      <span>{t("الترتيب", "Sort order")}</span>
                      <input
                        dir="ltr"
                        type="number"
                        min={0}
                        value={mForm.sortOrder}
                        onChange={(e) => setMForm((s) => ({ ...s, sortOrder: e.target.value }))}
                      />
                    </label>
                  </div>
                  <div className="ad-check-row">
                    <label><input type="checkbox" checked={mForm.isPublished} onChange={(e) => setMForm((s) => ({ ...s, isPublished: e.target.checked }))} /> {t("منشور في الموقع", "Published")}</label>
                  </div>
                  <div className="ad-modal-foot">
                    <button type="submit" className="ad-btn ad-btn--primary" disabled={busy === "modal-media"}>
                      {t("حفظ", "Save")}
                    </button>
                    <button type="button" className="ad-btn" onClick={() => setModal({ kind: "none" })}>
                      {t("إلغاء", "Cancel")}
                    </button>
                  </div>
                </form>
              ) : null}

              {modal.kind === "staff" ? (
                <form className="ad-modal-form" onSubmit={submitStaff}>
                  <div className="ad-form-grid">
                    <label className="ad-field ad-field--wide">
                      <span>{t("الاسم بالكامل", "Full name")}</span>
                      <input
                        required
                        minLength={2}
                        value={sForm.fullName}
                        onChange={(e) => setSForm((s) => ({ ...s, fullName: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field ad-field--wide">
                      <span>{t("البريد الإلكتروني", "Email")}</span>
                      <input
                        dir="ltr"
                        type="email"
                        required
                        value={sForm.email}
                        onChange={(e) => setSForm((s) => ({ ...s, email: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field ad-field--wide">
                      <span>
                        {modal.mode === "edit"
                          ? t("كلمة مرور جديدة (اتركها فارغة إن لم ترغب بتغييرها)", "New password (leave blank to keep current)")
                          : t("كلمة المرور (8 أحرف على الأقل)", "Password (min 8 chars)")}
                      </span>
                      <input
                        dir="ltr"
                        type="text"
                        required={modal.mode === "create"}
                        minLength={modal.mode === "create" ? 8 : undefined}
                        placeholder={modal.mode === "edit" ? "••••••••" : "Parmejano#2026"}
                        value={sForm.password}
                        onChange={(e) => setSForm((s) => ({ ...s, password: e.target.value }))}
                      />
                    </label>
                    <label className="ad-field">
                      <span>{t("الدور / الصلاحية", "Role")}</span>
                      <select
                        value={sForm.role}
                        onChange={(e) => setSForm((s) => ({ ...s, role: e.target.value as (typeof ROLES)[number] }))}
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>{roleLabel[r]}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="ad-check-row">
                    <label><input type="checkbox" checked={sForm.active} onChange={(e) => setSForm((s) => ({ ...s, active: e.target.checked }))} /> {t("حساب نشط (يسمح بالدخول)", "Active account")}</label>
                  </div>
                  <div className="ad-modal-foot">
                    <button type="submit" className="ad-btn ad-btn--primary" disabled={busy === "modal-staff"}>
                      {modal.mode === "edit" ? t("حفظ التعديلات", "Save changes") : t("إنشاء الحساب", "Create account")}
                    </button>
                    <button type="button" className="ad-btn" onClick={() => setModal({ kind: "none" })}>
                      {t("إلغاء", "Cancel")}
                    </button>
                  </div>
                </form>
              ) : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
