"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { motion} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { RecipeDetail } from "./RecipeArt";
import { useCart } from "./Cart";
import { Totals } from "./Checkout";
import { Arrow, Oven } from "./Graphics";
import { OrderReviewForm } from "./OrderReviewForm";
import { readReceipt, type Receipt } from "@/lib/demo-order";
import {
  flowForMethod,
  orderStatuses,
  cancelReasons,
  readOrderStatus,
  type CancelReason,
  type OrderStatus,
  type StatusRecord,
} from "@/lib/staff-demo";
import { findParmejanoProduct, parmejanoToppings } from "@/lib/parmejano";
import type { StaffLabels } from "./StaffBoard";

type RemoteOrderResponse = {
  source: "supabase";
  order: {
    token: string;
    status: string;
    method: Receipt["method"];
    note: Receipt["note"];
    payment: Receipt["payment"];
    created: string;
    updated: string;
    cancelReason: string | null;
    lines: Receipt["lines"];
    price: Receipt["price"];
  };
};

function subscribeStatus(fn: () => void) {
  window.addEventListener("forn:staff", fn);
  window.addEventListener("storage", fn);
  window.addEventListener("pageshow", fn);
  return () => {
    window.removeEventListener("forn:staff", fn);
    window.removeEventListener("storage", fn);
    window.removeEventListener("pageshow", fn);
  };
}

function toOrderStatus(raw: string): OrderStatus {
  return (orderStatuses as readonly string[]).includes(raw)
    ? (raw as OrderStatus)
    : "new";
}

function toCancelReason(raw: string | null | undefined): CancelReason | undefined {
  if (!raw) return undefined;
  return (cancelReasons as readonly string[]).includes(raw)
    ? (raw as CancelReason)
    : "customer_request";
}

export function LocalReceipt({
  token,
  staffLabels,
}: {
  token: string;
  staffLabels: StaffLabels;
}) {
  const reduced = useReducedMotion();
  const { builder, ready, order: l, price, root, names, extraNames } = useCart();

  const localReceipt = useMemo(
    () => (ready ? readReceipt(token) : null),
    [ready, token],
  );

  const [remote, setRemote] = useState<RemoteOrderResponse["order"] | null>(null);
  const [remoteChecked, setRemoteChecked] = useState(false);

  useEffect(() => {
    let active = true;
    let stopPolling = false;

    async function loadRemote() {
      if (stopPolling) return;
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(token)}`, {
          cache: "no-store",
        });
        if (!active) return;
        if (res.status === 404 || res.status === 400 || res.status === 503) {
          stopPolling = true;
          setRemoteChecked(true);
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as RemoteOrderResponse;
          if (data?.order) {
            setRemote(data.order);
            if (
              data.order.status === "completed" ||
              data.order.status === "cancelled"
            ) {
              stopPolling = true;
            }
          }
        }
      } catch {
        // Network error — keep local fallback and retry next tick
      } finally {
        if (active) setRemoteChecked(true);
      }
    }

    void loadRemote();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadRemote();
      }
    }, 5000);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void loadRemote();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [token]);

  const localStatusJson = useSyncExternalStore(
    subscribeStatus,
    () =>
      ready && localReceipt
        ? JSON.stringify(readOrderStatus(token, localReceipt.created))
        : "",
    () => "",
  );

  const receipt: Receipt | null = useMemo(() => {
    if (remote) {
      return {
        token: remote.token,
        created: remote.created,
        method: remote.method,
        note: remote.note,
        payment: remote.payment ?? "cash",
        lines: remote.lines,
        price: remote.price,
      };
    }
    return localReceipt;
  }, [remote, localReceipt]);

  const statusRecord: StatusRecord | null = useMemo(() => {
    if (remote) {
      const st = toOrderStatus(remote.status);
      const at = remote.updated || remote.created;
      return {
        status: st,
        updatedAt: at,
        reason: toCancelReason(remote.cancelReason),
        history: [{ status: st, at }],
      };
    }
    return localStatusJson ? (JSON.parse(localStatusJson) as StatusRecord) : null;
  }, [remote, localStatusJson]);

  if (!ready || (!localReceipt && !remoteChecked)) {
    return <p role="status">{l.loading}</p>;
  }
  if (!receipt)
    return (
      <div className="empty-cart">
        <h1>{l.missing}</h1>
        <p>{l.missingHint}</p>
        <Link className="cta" href={root + "/menu"}>
          {l.again}
          <Arrow />
        </Link>
      </div>
    );
  const { lines, method, note, payment } = receipt;
  const isAr = root.startsWith("/ar");
  const paymentLabels = {
    cash: isAr ? "كاش عند الاستلام" : "Cash on delivery",
    card_on_delivery: isAr ? "بطاقة / ماكينة عند الاستلام" : "Card on delivery",
    instapay_demo: isAr ? "InstaPay (محاكاة تجريبية)" : "InstaPay (Demo simulation)",
    online_pending: isAr ? "دفع إلكتروني (قريباً)" : "Online payment (Coming soon)",
  } as const;
  return (
    <motion.article
      className="ticket"
      initial={reduced ? false : { opacity: 0, y: 34, scale: 0.96 }}
      animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="ticket-head">
        <motion.div
          className="ticket-emblem"
          initial={reduced ? false : { scale: 0.6, rotate: -14, opacity: 0 }}
          animate={reduced ? undefined : { scale: 1, rotate: 0, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 340,
            damping: 20,
            delay: 0.08,
          }}
        >
          <Oven />
        </motion.div>
        <p className="ticket-kicker">{l.receipt}</p>
        <h1>{l.success}</h1>
        <p>
          {l.number}{" "}
          <bdi dir="ltr" className="ticket-number">
            #{token.slice(0, 8).toUpperCase()}
          </bdi>
        </p>
      </div>
      <ul>
        {lines.map((line, i) => (
          <motion.li
            key={i}
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={reduced ? undefined : { opacity: 1, y: 0 }}
            transition={{
              duration: 0.34,
              delay: 0.16 + i * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div>
              <strong>
                {line.quantity} ×{" "}
                {line.id === "custom"
                  ? line.recipe.name
                  : line.id === "parmejano"
                    ? (() => {
                        const pmj = findParmejanoProduct(line.slug);
                        return pmj ? (isAr ? pmj.nameAr : pmj.nameEn) : line.slug;
                      })()
                    : names[line.id]}
              </strong>
              {line.id === "custom" ? (
                <RecipeDetail recipe={line.recipe} labels={builder} />
              ) : line.id === "parmejano" ? (
                <p>
                  {line.extras
                    .map((tid) => {
                      const found = parmejanoToppings.find((t) => t.id === tid);
                      return found ? (isAr ? found.nameAr : found.nameEn) : tid;
                    })
                    .join(" · ")}
                </p>
              ) : (
                <p>
                  {[
                    line.size ? line.size + " " + l.cm : "",
                    ...line.extras.map((id) => extraNames[id]),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>
            <bdi>{price(receipt.price.amounts[i] ?? 0)}</bdi>
          </motion.li>
        ))}
      </ul>
      <Totals price={receipt.price} method={method} />
      {note !== "none" && (
        <p>
          {l.note} · {l[note]}
        </p>
      )}
      <p className="payment">
        {paymentLabels[payment ?? "cash"]} · {l.payment}
      </p>
      <p>{l.warning}</p>
      <p>
        {remote
          ? isAr
            ? "محفوظ في قاعدة بيانات بارميجانو (Supabase) ويتحدث تلقائياً مع المطبخ."
            : "Synced with Parmejano database (Supabase) with live kitchen updates."
          : l.local}
      </p>
      {statusRecord && (
        <div className="receipt-tracker" aria-live="polite">
          <div className="receipt-tracker-head">
            <strong>{staffLabels.statusLabel}</strong>
            <span className="status-chip" data-status={statusRecord.status}>
              {staffLabels.statuses[statusRecord.status]}
            </span>
          </div>
          {statusRecord.status !== "cancelled" && (
            <ol className="status-stepper">
              {flowForMethod(method).map((step, i) => {
                const flow = flowForMethod(method);
                const currentIdx = flow.indexOf(statusRecord.status);
                const done = i < currentIdx;
                const active = i === currentIdx;
                return (
                  <li
                    key={step}
                    data-done={done}
                    data-active={active}
                  >
                    <span className="status-step-dot" aria-hidden="true" />
                    <span>{staffLabels.statuses[step]}</span>
                  </li>
                );
              })}
            </ol>
          )}
          {statusRecord.reason && (
            <p className="staff-reason">
              {staffLabels.reason}: {staffLabels.reasons[statusRecord.reason]}
            </p>
          )}
          <div className="receipt-tracker-foot">
            <span>{staffLabels.liveHint}</span>
            <Link href={root + "/staff"} className="more-link">
              {staffLabels.title}
            </Link>
          </div>
        </div>
      )}
      {remote && statusRecord?.status === "completed" ? (
        <OrderReviewForm orderToken={token} isAr={isAr} />
      ) : null}
      <Link className="cta" href={root + "/menu"}>
        {l.again}
        <Arrow />
      </Link>
    </motion.article>
  );
}
