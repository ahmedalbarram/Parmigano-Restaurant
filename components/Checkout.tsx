"use client";
import { useForm, useWatch } from "react-hook-form";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useCart, EmptyCart, currentLines } from "./Cart";
import { BagLines } from "./BagLines";
import { settings } from "@/lib/catalog";
import {
  notes,
  openForDemo,
  quoteAmounts,
  lineKey,
  type DemoMode,
  type Method,
  type Note,
  type PaymentMethod,
} from "@/lib/cart";
import {
  draftKey,
  defaultDraft,
  getDraft,
  pendingAttempt,
  pendingKey,
  receiptSchema,
  saveReceipt,
  totalsSchema,
  type Draft,
  type Receipt,
} from "@/lib/demo-order";
import { Arrow } from "./Graphics";
import { SelectMenu } from "./SelectMenu";

function networkEvents(render: () => void) {
  window.addEventListener("online", render);
  window.addEventListener("offline", render);
  const timer = window.setInterval(render, 30000);
  return () => {
    window.removeEventListener("online", render);
    window.removeEventListener("offline", render);
    window.clearInterval(timer);
  };
}
function status() {
  return !navigator.onLine
    ? "offline"
    : openForDemo("auto")
      ? "open"
      : "closed";
}

export function Totals({
  price: totals,
  method,
}: {
  price: Receipt["price"];
  method: Method;
}) {
  const reduced = useReducedMotion();
  const { order: l, price } = useCart();
  return (
    <div className="totals">
      <div className="money-line">
        <span>{l.subtotal}</span>
        <motion.bdi
          key={totals.subtotal}
          initial={reduced ? false : { y: 4, opacity: 0.65 }}
          animate={reduced ? undefined : { y: 0, opacity: 1 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {price(totals.subtotal)}
        </motion.bdi>
      </div>
      <div className="money-line">
        <span>
          {method === "pickup" ? l.pickup : l.fee + " · " + l[method]}
        </span>
        <motion.bdi
          key={totals.fee}
          initial={reduced ? false : { y: 4, opacity: 0.65 }}
          animate={reduced ? undefined : { y: 0, opacity: 1 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {totals.fee ? price(totals.fee) : l.free}
        </motion.bdi>
      </div>
      <div className="money-line grand" aria-live="polite">
        <strong>{l.total}</strong>
        <motion.bdi
          key={totals.total}
          initial={reduced ? false : { scale: 0.9, y: 6, opacity: 0.55 }}
          animate={reduced ? undefined : { scale: 1, y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
        >
          {price(totals.total)}
        </motion.bdi>
      </div>
    </div>
  );
}

export function Checkout() {
  const reduced = useReducedMotion();
  const { ready, lines, amounts, order: l, root, stale, price, change } = useCart();
  const router = useRouter();
  const { control, reset, setValue, getValues, handleSubmit } = useForm<Draft>({
    defaultValues: defaultDraft,
  });
  const {
    method = "pickup",
    mode = "open",
    note = "none",
    payment = "cash",
  } = useWatch({ control });
  const isAr = root.startsWith("/ar");
  const paymentOptions: { value: PaymentMethod; label: string; meta: string }[] = [
    {
      value: "cash",
      label: isAr ? "كاش عند الاستلام" : "Cash on delivery",
      meta: isAr ? "متاح للتجربة" : "Demo ready",
    },
    {
      value: "card_on_delivery",
      label: isAr ? "بطاقة / ماكينة عند الاستلام" : "Card on delivery",
      meta: isAr ? "محاكاة" : "Simulated",
    },
    {
      value: "instapay_demo",
      label: isAr ? "InstaPay (محاكاة تجريبية)" : "InstaPay (Demo)",
      meta: isAr ? "بدون خصم فعلي" : "No real charge",
    },
    {
      value: "online_pending",
      label: isAr ? "بوابة الدفع الإلكتروني" : "Online payment gateway",
      meta: isAr ? "المرحلة القادمة" : "Coming next",
    },
  ];
  const [editKey, setEditing] = useState("");
  const editing = lines.some((line) => lineKey(line) === editKey)
    ? editKey
    : "";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revised, setRevised] = useState<{
    signature: string;
    price: Receipt["price"];
  } | null>(null);
  const network = useSyncExternalStore(networkEvents, status, () => "open");
  const locked = useRef(false);
  const inFlight = useRef<AbortController | null>(null);
  const [done, setDone] = useState("");
  useEffect(() => {
    reset(getDraft());
    return () => inFlight.current?.abort();
  }, [reset]);
  const delivery = method !== "pickup";
  const closed = mode === "closed" || (mode === "auto" && network === "closed");
  const signature = JSON.stringify({ lines, method });
  const changedPrice = revised?.signature === signature;
  const totals = changedPrice ? revised.price : amounts ? quoteAmounts(amounts, method) : null;
  const pendingEdit = lines.length > 0 && !!editing;
  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setValue<keyof Draft>(key, value);
    setError("");
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(getValues()));
    } catch {
      setError(l.storage);
    }
  }
  function finish(receipt: Receipt) {
    // An order has been saved even if this browser cannot cache the receipt.
    try {
      saveReceipt(receipt);
      if (JSON.stringify(currentLines()) === JSON.stringify(receipt.lines))
        change({ type: "clear" });
      sessionStorage.removeItem(pendingKey);
      sessionStorage.removeItem(draftKey);
    } catch {
      // The receipt can be opened directly from the server.
    }
    setDone(receipt.token);
    router.replace(root + "/order/" + receipt.token);
  }
  async function submit(draft: Draft) {
    if (
      locked.current ||
      pendingEdit ||
      !lines.length ||
      closed ||
      network === "offline"
    )
      return;
    locked.current = true;
    setBusy(true);
    setError("");
    const controller = new AbortController();
    inFlight.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    try {
      if (JSON.stringify(currentLines()) !== JSON.stringify(lines)) {
        setError(l.changed);
        return;
      }
      const attempt = pendingAttempt({ ...draft, lines });
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attempt, expected: totals }),
        signal: controller.signal,
      });
      const body = await response.json();
      if (response.status === 409 && body.error === "reprice") {
        setRevised({ signature, price: totalsSchema.parse(body.price) });
        setError(l.reprice);
        return;
      }
      if (!response.ok) {
        setError(
          body.error === "closed"
            ? l.closed
            : body.error === "unavailable"
              ? l.unavailable
              : l.failed,
        );
        return;
      }
      const receipt = receiptSchema.parse(body.receipt);
      if (receipt.token !== attempt.key) throw new Error("Unexpected receipt");
      finish(receipt);
    } catch (e) {
      setError(
        e instanceof DOMException &&
          ["QuotaExceededError", "SecurityError"].includes(e.name)
          ? l.storage
          : l.failed,
      );
    } finally {
      window.clearTimeout(timeout);
      inFlight.current = null;
      locked.current = false;
      setBusy(false);
    }
  }
  if (!ready) return <p role="status">{l.loading}</p>;
  if (done)
    return (
      <Link className="more-link" href={root + "/order/" + done}>
        {l.receipt} <Arrow />
      </Link>
    );
  const notice =
    network === "offline"
      ? l.offline
      : closed
        ? l.closed
        : pendingEdit
          ? l.finishEdit
          : error;
  return (
    <>
      <div className="order-steps" aria-hidden="true">
        <span className="order-step" data-done="true">
          <b dir="ltr">01</b>
          {l.cart}
        </span>
        <span className="order-step-sep" />
        <span className="order-step" data-active="true">
          <b dir="ltr">02</b>
          {l.review}
        </span>
        <span className="order-step-sep" />
        <span className="order-step">
          <b dir="ltr">03</b>
          {l.receipt}
        </span>
      </div>
      <motion.h1
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={reduced ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        {l.review}
      </motion.h1>
      {stale && <p role="alert">{l.stale}</p>}
      {!lines.length ? (
        <EmptyCart />
      ) : (
        <form
          onSubmit={(event) => void handleSubmit(submit)(event)}
          className="checkout-grid"
          aria-busy={busy}
        >
          <fieldset className="checkout-choices" disabled={busy}>
            <legend className="sr-only">{l.review}</legend>
            <section>
              <h2>{l.products}</h2>
              <BagLines
                editing={editing}
                setEditing={setEditing}
                amounts={totals?.amounts}
              />
              <Link className="more-link" href={root + "/menu"}>
                + {l.more}
              </Link>
            </section>
            <fieldset className="fulfill-choice">
              <legend>{l.fulfillment}</legend>
              <div className="method-picks">
                <label className="method-card" data-selected={!delivery}>
                  {!delivery && !reduced && (
                    <motion.span
                      layoutId="method-pill"
                      className="method-card-bg"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <input
                    name="method"
                    type="radio"
                    value="pickup"
                    checked={!delivery}
                    onChange={() => update("method", "pickup")}
                  />
                  <span>{l.pickup}</span>
                </label>
                <label className="method-card" data-selected={delivery}>
                  {delivery && !reduced && (
                    <motion.span
                      layoutId="method-pill"
                      className="method-card-bg"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <input
                    name="method"
                    type="radio"
                    value="delivery"
                    checked={delivery}
                    onChange={() => update("method", "zoneA")}
                  />
                  <span>{l.delivery}</span>
                </label>
              </div>
              <AnimatePresence initial={false}>
                {delivery && (
                  <motion.div
                    initial={reduced ? false : { opacity: 0, y: -10 }}
                    animate={reduced ? undefined : { opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <SelectMenu<Method>
                      label={l.zone}
                      value={method}
                      onChange={(val) => update("method", val)}
                      options={(["zoneA", "zoneB"] as const).map((zone) => ({
                        value: zone,
                        label: l[zone],
                        meta: price(settings.zones[zone]),
                      }))}
                    />
                    <p className="checkout-address-hint">
                      {method === "zoneA" ? l.addressA : l.addressB}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </fieldset>
            <section className="preset">
              <h2>{l.customer}</h2>
              <p>
                {l.guest} · <bdi dir="ltr">{l.phone}</bdi>
              </p>
              <SelectMenu<Note>
                label={l.note}
                value={note}
                onChange={(val) => update("note", val)}
                options={notes.map((id) => ({
                  value: id,
                  label: l[id],
                }))}
              />
              <SelectMenu<PaymentMethod>
                label={isAr ? "طريقة الدفع (بيئة تجريبية)" : "Payment method (simulated)"}
                value={payment}
                onChange={(val) => update("payment", val)}
                options={paymentOptions}
              />
              <p className="checkout-address-hint">
                {payment === "online_pending"
                  ? isAr
                    ? "سيتم ربط بوابة الدفع الإلكتروني في المرحلة الأخيرة. الطلب الآن يُسجّل تجريبياً بدون أي خصم."
                    : "The live payment gateway will be connected in the final phase. This order is simulated with no charge."
                  : isAr
                    ? "كل عمليات الدفع هنا محاكاة محلية لاختبار دورة الطلب الكاملة."
                    : "All payment options here are local simulations to test the full order flow."}
              </p>
            </section>
          </fieldset>
          <motion.aside
            className="bill"
            initial={reduced ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {totals ? <Totals price={totals} method={method} /> : <p>{l.loading}</p>}
            <p className="payment">{l.payment}</p>
            <SelectMenu<DemoMode>
              label={l.mode}
              value={mode}
              disabled={busy}
              tone="dark"
              onChange={(val) => update("mode", val)}
              options={[
                { value: "open", label: l.open, dot: "open" },
                { value: "closed", label: l.shut, dot: "closed" },
                { value: "auto", label: l.auto, dot: "auto" },
              ]}
            />
            {mode !== "open" && (
              <p>
                {l.hours} ·{" "}
                <bdi dir="ltr">
                  {settings.opens} – {settings.closes}
                </bdi>
              </p>
            )}
            <p className="demo-warning">{l.warning}</p>
            {notice && (
              <p role="alert" className="order-error">
                {notice}
              </p>
            )}
            <button
              type="submit"
              className="cta"
              disabled={busy || closed || pendingEdit || network === "offline"}
            >
              {busy
                ? l.busy
                : error === l.failed || error === l.storage
                  ? l.retry
                  : l.confirm}
              <Arrow />
            </button>
          </motion.aside>
        </form>
      )}
    </>
  );
}
