"use client";
import {
  createContext,
  useContext,
  useRef,
  useState,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import {
  amount,
  cartReducer,
  cartKey,
  restoreCart,
  lineKey,
  type CartAction,
  type CartError,
  type Line,
} from "@/lib/cart";
import { categoryOf, type Slug } from "@/lib/product";
import { catalog } from "@/lib/catalog";
import type ar from "@/messages/ar.json";
import { BagLines } from "./BagLines";
import { Arrow, Oven } from "./Graphics";
import { defaultDraft, totalsSchema } from "@/lib/demo-order";

export type CartLabels = {
  builder: typeof ar.builder;
  order: typeof ar.order;
  currency: string;
  names: Record<Slug, string>;
  extraNames: typeof ar.extraNames;
};
type CartValue = CartLabels & {
  lines: Line[];
  ready: boolean;
  stale: boolean;
  blocked: boolean;
  root: string;
  count: number;
  subtotal: number | null;
  amounts: number[] | undefined;
  price: (value: number) => string;
  change: (action: CartAction) => CartError | null;
  show: (text: string) => void;
  open: () => void;
};
const CartContext = createContext<CartValue | null>(null);
export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("Cart provider missing");
  return value;
}
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  window.addEventListener("forn:cart", fn);
  window.addEventListener("pageshow", fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener("forn:cart", fn);
    window.removeEventListener("pageshow", fn);
  };
}
function readCart() {
  try {
    return localStorage.getItem(cartKey);
  } catch {
    return false as const;
  }
}
export function currentLines() {
  const raw = readCart();
  if (raw === false) throw new Error("storage");
  return restoreCart(raw).lines;
}
function change(action: CartAction): CartError | null {
  try {
    const lines = cartReducer(currentLines(), action);
    if (!lines.length) localStorage.removeItem(cartKey);
    else localStorage.setItem(cartKey, JSON.stringify({ version: 1, lines }));
    window.dispatchEvent(new Event("forn:cart"));
    return null;
  } catch (e) {
    if (
      e instanceof Error &&
      (e.message === "limit" ||
        e.message === "unavailable" ||
        e.message === "changed")
    )
      return e.message;
    return "storage";
  }
}

export function CartProvider({
  children,
  labels,
  root,
}: {
  children: React.ReactNode;
  labels: CartLabels;
  root: string;
}) {
  const path = usePathname();
  const raw = useSyncExternalStore(subscribe, readCart, () => undefined);
  const { lines, stale } = useMemo(
    () => restoreCart(typeof raw === "string" ? raw : null),
    [raw],
  );
  const [message, setMessage] = useState("");
  const timer = useRef<number>(undefined);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const price = (value: number) =>
    labels.currency.replace("%s", String(value / 100));
  const l = labels.order;
  function show(text: string) {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = window.setTimeout(() => setMessage(""), 2400);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  const [drawer, setDrawer] = useState(false);
  const needsQuote = lines.some(line => line.id === "parmejano");
  const [live, setLive] = useState<{ lines: Line[]; amounts: number[] }>();
  const amounts = needsQuote
    ? (live?.lines === lines ? live.amounts : undefined)
    : lines.map(amount);
  const subtotal = amounts?.reduce((sum, value) => sum + value, 0) ?? null;
  useEffect(() => {
    if (!needsQuote) return;
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch("/api/demo/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...defaultDraft, lines, key: "00000000-0000-4000-8000-000000000000" }),
          signal: controller.signal,
        });
        if (!response.ok) return;
        const parsed = totalsSchema.safeParse((await response.json()).price);
        if (parsed.success && parsed.data.amounts.length === lines.length && !controller.signal.aborted)
          setLive({ lines, amounts: parsed.data.amounts });
      } catch {
        // Confirmation can retry pricing when the preview is unavailable.
      }
    })();
    return () => controller.abort();
  }, [lines, needsQuote, path, drawer]);
  function open() {
    setMessage("");
    setDrawer(true);
  }
  const bar = count > 0 && (path === root || path === root + "/menu");
  return (
    <CartContext.Provider
      value={{
        ...labels,
        root,
        lines,
        price,
        ready: raw !== undefined,
        blocked: raw === false,
        stale,
        count,
        subtotal,
        amounts,
        show,
        change,
        open,
      }}
    >
      {children}
      {bar && (
        <button className="cart-bar" onClick={open}>
          <span>
            <b>{count}</b>
            {l.view}
          </span>
          {subtotal !== null && <bdi>{price(subtotal)}</bdi>}
        </button>
      )}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="cart-toast"
      >
        {path === root + "/checkout" || path.startsWith(root + "/order/")
          ? ""
          : message}
      </div>
      {drawer && (
        <CartDrawer path={path} dismiss={() => setDrawer(false)} />
      )}
    </CartContext.Provider>
  );
}
export function CartButton() {
  const { count, open, order: l } = useCart();
  return (
    <button
      type="button"
      className="cart-trigger"
      aria-label={l.cart + " · " + count}
      aria-haspopup="dialog"
      onClick={open}
    >
      <svg
        width="27"
        height="28"
        viewBox="0 0 28 30"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M5 9h18l2 17H3zM9 12V8a5 5 0 0 1 10 0v4" />
      </svg>
      <span key={count}>{count}</span>
    </button>
  );
}
export function EmptyCart() {
  const reduced = useReducedMotion();
  const { order: l, root, blocked } = useCart();
  return (
    <motion.div
      className="empty-cart"
      initial={reduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
      animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="empty-cart-emblem" aria-hidden="true">
        <Oven />
      </div>
      <h2>{l.empty}</h2>
      <p>{blocked ? l.storage : l.emptyHint}</p>
      <Link
        className="cta"
        href={root + "/menu"}
        onClick={(e) => e.currentTarget.closest("dialog")?.close()}
      >
        {l.menu}
        <Arrow />
      </Link>
    </motion.div>
  );
}
function CartDrawer({
  path,
  dismiss,
}: {
  path: string;
  dismiss: () => void;
}) {
  const reduced = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const openedOn = useRef(path);
  const { order: l, lines, count, root, price, subtotal, stale } = useCart();
  const [editKey, setEditing] = useState("");
  const editing = lines.some((line) => lineKey(line) === editKey)
    ? editKey
    : "";
  useEffect(() => {
    const el = dialog.current;
    if (path === openedOn.current) el?.showModal();
    else el?.close();
    return () => el?.close();
  }, [path]);
  async function close() {
    const el = dialog.current;
    if (!el || el.dataset.exit) return;
    el.setAttribute("data-exit", "yes");
    await Promise.allSettled(el.getAnimations().map((a) => a.finished));
    el.close();
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="bag-title"
      className="cart-drawer"
      onCancel={(e) => {
        e.preventDefault();
        void close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) void close();
      }}
      onClose={(e) => {
        if (!e.currentTarget.open) dismiss();
      }}
    >
      <div className="bag-inner">
        <div className="bag-head">
          <div className="bag-title-group">
            <h2 id="bag-title">{l.yourCart}</h2>
            <AnimatePresence mode="popLayout" initial={false}>
              {count > 0 && (
                <motion.span
                  key={count}
                  className="bag-count-pill"
                  aria-hidden="true"
                  initial={reduced ? false : { scale: 0.72, opacity: 0 }}
                  animate={reduced ? undefined : { scale: 1, opacity: 1 }}
                  exit={reduced ? undefined : { scale: 0.72, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <button type="button" onClick={close} aria-label={l.close}>
            ×
          </button>
        </div>
        {stale && <p role="alert">{l.stale}</p>}
        {lines.length === 0 ? (
          <EmptyCart />
        ) : (
          <>
            <BagLines editing={editing} setEditing={setEditing} />
            <Link
              href={root + "/menu"}
              onClick={() => dialog.current?.close()}
              className="more-link"
            >
              + {l.more}
            </Link>
            <SmartComboStrip />
            <div className="bag-foot">
              <div className="money-line" aria-live="polite">
                <strong>{l.subtotal}</strong>
                <motion.bdi
                  key={subtotal}
                  initial={reduced ? false : { y: 6, opacity: 0.6 }}
                  animate={reduced ? undefined : { y: 0, opacity: 1 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {subtotal === null ? "—" : price(subtotal)}
                </motion.bdi>
              </div>
              {editing ? (
                <p className="bag-edit-hint">{l.finishEdit}</p>
              ) : (
                <Link
                  className="cta"
                  href={root + "/checkout"}
                  onClick={() => dialog.current?.close()}
                >
                  {l.checkout}
                  <Arrow />
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

function SmartComboStrip() {
  const { lines, names, price, change, show, order, root } = useCart();
  const isAr = root.startsWith("/ar");
  const hasPizza = lines.some(
    (line) =>
      line.id === "custom" ||
      (line.id === "parmejano" && !line.slug.startsWith("mojito-") && !line.slug.startsWith("smoothie-")) ||
      (line.id !== "parmejano" && (categoryOf(line.id) === "pizza" || categoryOf(line.id) === "slices")),
  );
  if (!hasPizza) return null;

  const hasDrink = lines.some(
    (line) =>
      line.id !== "custom" &&
      line.id !== "parmejano" &&
      categoryOf(line.id) === "drinks",
  );
  const hasDessert = lines.some(
    (line) =>
      line.id !== "custom" &&
      line.id !== "parmejano" &&
      categoryOf(line.id) === "desserts",
  );
  if (hasDrink && hasDessert) return null;

  const suggestion = !hasDrink
    ? { id: "hibiscus" as const, cost: catalog.drinks[2].prices[0] }
    : { id: "cannoli" as const, cost: catalog.desserts[2].prices[0] };

  return (
    <div className="smart-combo-strip">
      {/* eslint-disable-next-line @next/next/no-img-element -- transparent thumbnail */}
      <img
        src={`/images/menu-${suggestion.id}-320.webp`}
        width="54"
        height="44"
        alt=""
      />
      <div className="smart-combo-copy">
        <span>{isAr ? "كمّلها بـ" : "Complete it with"}</span>
        <strong>
          {names[suggestion.id]}{" "}
          <bdi>+ {price(suggestion.cost)}</bdi>
        </strong>
      </div>
      <button
        type="button"
        className="smart-combo-btn"
        onClick={() => {
          const err = change({
            type: "add",
            line: { id: suggestion.id, size: null, extras: [], quantity: 1 },
          });
          show(err ? order[err] : order.added + " · " + names[suggestion.id]);
        }}
      >
        + {isAr ? "ضيف" : "Add"}
      </button>
    </div>
  );
}

export function flyToCart(origin: HTMLElement) {
  const target = document.querySelector<HTMLElement>(".cart-trigger");
  if (!target || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const dest = target.getBoundingClientRect();
  if (
    !dest.width ||
    !dest.height ||
    dest.top < 0 ||
    dest.bottom > innerHeight ||
    getComputedStyle(target).visibility === "hidden"
  )
    return;
  const image = origin
    .closest(".sheet-inner,.product-page")
    ?.querySelector<HTMLImageElement>(".food-stage img");
  if (!image?.complete || !image.naturalWidth) return;
  let start = image.getBoundingClientRect();
  if (start.bottom < 0 || start.top > innerHeight)
    start = origin.getBoundingClientRect();
  const thumb = document.createElement("img");
  thumb.src = image.currentSrc;
  thumb.alt = "";
  thumb.className = "flying-food";
  thumb.setAttribute("aria-hidden", "true");
  const x = start.left + start.width / 2 - 44,
    y = start.top + start.height / 2 - 35;
  thumb.style.left = x + "px";
  thumb.style.top = y + "px";
  document.body.appendChild(thumb);
  const dx = dest.left + dest.width / 2 - x - 44,
    dy = dest.top + dest.height / 2 - y - 35;
  const flight = thumb.animate(
    [
      { transform: "translate(0,0)" },
      { transform: `translate(${dx * 0.45}px,${dy * 0.55 - 30}px) scale(.85)` },
      { transform: `translate(${dx}px,${dy}px) scale(.24)`, opacity: 0.3 },
    ],
    { duration: 405, easing: "cubic-bezier(.28,.4,.5,1)" },
  );
  flight.finished.then(
    () => thumb.remove(),
    () => thumb.remove(),
  );
}
