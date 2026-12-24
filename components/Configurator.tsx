"use client";
import { useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import {
  type Choice,
  type Product,
  type Extra,
  lineTotal,
  choiceUrl,
  parseChoice,
} from "@/lib/product";
import { type DisplayProduct } from "@/lib/presentation";
import { sizes } from "@/lib/catalog";
import { Food } from "./Food";
import { Arrow } from "./Graphics";
import { useCart, flyToCart } from "./Cart";

type Labels = {
  back: string;
  close: string;
  language: string;
  other: string;
  sizeLabel: string;
  sizes: string[];
  extras: string;
  options: { id: Extra; label: string; amount: string }[];
  quantity: string;
  increase: string;
  decrease: string;
  total: string;
  preview: string;
  allergens: string;
  note: string;
  copy: string;
  copied: string;
  failed: string;
  soldOut: string;
  currency: string;
};
type Props = {
  product: Product;
  item: DisplayProduct;
  locale: string;
  modal: boolean;
  initial: Choice;
  labels: Labels;
};
// A restored intercepted route can reuse its first server payload. The history
// entry contains the latest choice, including changes made before going Back.
function watchChoice(render: () => void) {
  window.addEventListener("popstate", render);
  window.addEventListener("forn:selection", render);
  return () => {
    window.removeEventListener("popstate", render);
    window.removeEventListener("forn:selection", render);
  };
}
export function Configurator({
  product,
  item,
  locale,
  modal,
  initial,
  labels: l,
}: Props) {
  const reduced = useReducedMotion();
  const search = useSyncExternalStore(
    watchChoice,
    () => location.search,
    () => null,
  );
  const choice =
    search === null
      ? initial
      : parseChoice(product, Object.fromEntries(new URLSearchParams(search)));
  const [feedback, setFeedback] = useState("");
  const [adding, setAdding] = useState(false);
  const { order, ready, change, show } = useCart();
  const { size, quantity, extras } = choice;
  const total = lineTotal(product, choice);
  const Heading = modal ? "h2" : "h1";
  const dishScale = size === 25 ? 0.8 : size === 32 ? 1.04 : 0.96;

  function add(button: HTMLButtonElement) {
    if (adding || !ready) return;
    const fail = change({ type: "add", line: { id: item.id, ...choice } });
    if (fail) {
      setFeedback(order[fail]);
      return;
    }
    setAdding(true);
    setFeedback(order.added);
    show(order.added + " · " + item.name);
    const target = document.querySelector<HTMLElement>(".cart-trigger");
    target?.setAttribute("data-pulse", "");
    window.setTimeout(() => target?.removeAttribute("data-pulse"), 220);
    flyToCart(button);
    if (modal)
      button
        .closest("dialog")
        ?.querySelector<HTMLButtonElement>(".dismiss")
        ?.click();
    window.setTimeout(() => setAdding(false), 450);
  }
  function update(patch: Partial<Choice>) {
    const next = { ...choice, ...patch };
    setFeedback("");
    history.replaceState(null, "", choiceUrl(locale, item.id, next));
    window.dispatchEvent(new Event("forn:selection"));
  }
  function toggle(id: Extra) {
    update({
      extras: extras.includes(id)
        ? extras.filter((x) => x !== id)
        : [...extras, id],
    });
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(
        new URL(choiceUrl(locale, item.id, choice), location.origin).href,
      );
      setFeedback(l.copied);
    } catch {
      setFeedback(l.failed);
    }
  }
  return (
    <>
      <div className="product-tools">
        {modal ? (
          <a
            className="switch"
            href={choiceUrl(l.other, item.id, choice)}
            lang={l.other}
          >
            {l.language}
          </a>
        ) : (
          <a className="back-link" href={"/" + locale + "/menu#" + item.id}>
            <Arrow />
            {l.back}
          </a>
        )}
        <button type="button" className="copy-pick" onClick={copyLink}>
          {order.copy}
        </button>
      </div>
      <div className="config config-elevated">
        <div className="food-stage food-stage-elevated" data-size={size}>
          <div className="stage-ring" aria-hidden="true" />
          <motion.div
            className="stage-dish-motion"
            initial={
              reduced ? false : { opacity: 0, scale: 0.84, rotate: -14 }
            }
            animate={
              reduced
                ? undefined
                : { opacity: 1, scale: dishScale, rotate: 0 }
            }
            transition={{
              opacity: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
              scale: { type: "spring", stiffness: 260, damping: 22 },
              rotate: { type: "spring", stiffness: 210, damping: 20 },
            }}
          >
            <Food item={item} large />
          </motion.div>
          <AnimatePresence mode="wait" initial={false}>
            {size !== null && (
              <motion.span
                key={size}
                className="stage-size-pill"
                aria-hidden="true"
                dir="ltr"
                initial={reduced ? false : { opacity: 0, y: 10, scale: 0.88 }}
                animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, y: -8, scale: 0.88 }}
                transition={{ type: "spring", stiffness: 360, damping: 26 }}
              >
                {size} cm
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <motion.div
          className="config-body"
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={reduced ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <Heading id="product-title">{item.name}</Heading>
          <p className="product-desc">{item.ingredients}</p>
          {item.flags.length > 0 && (
            <details className="allergy">
              <summary>{l.allergens}</summary>
              <p>
                {item.flags.join(" · ")} — {l.note}
              </p>
            </details>
          )}
          {!item.soldOut && (
            <>
              {size !== null && (
                <>
                  <fieldset>
                    <legend>{l.sizeLabel}</legend>
                    <div className="size-picks size-picks-elevated">
                      {sizes.map((cm, i) => {
                        const selected = size === cm;
                        return (
                          <label
                            key={cm}
                            className="size-card"
                            data-selected={selected}
                          >
                            {selected && !reduced && (
                              <motion.span
                                layoutId={
                                  modal
                                    ? "size-pick-bg-modal"
                                    : "size-pick-bg-page"
                                }
                                className="size-card-bg"
                                transition={{
                                  type: "spring",
                                  stiffness: 380,
                                  damping: 30,
                                }}
                              />
                            )}
                            <input
                              type="radio"
                              name="size"
                              value={cm}
                              checked={selected}
                              onChange={() => update({ size: cm })}
                            />
                            <span>{l.sizes[i]}</span>
                            <bdi>{item.variants[i].price}</bdi>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                  <fieldset className="extras">
                    <legend>{l.extras}</legend>
                    {l.options.map((o) => {
                      const checked = extras.includes(o.id);
                      return (
                        <motion.label
                          key={o.id}
                          whileTap={reduced ? undefined : { scale: 0.99 }}
                          data-checked={checked}
                        >
                          <input
                            type="checkbox"
                            value={o.id}
                            checked={checked}
                            onChange={() => toggle(o.id)}
                          />
                          <span>{o.label}</span>
                          <bdi>+ {o.amount}</bdi>
                        </motion.label>
                      );
                    })}
                  </fieldset>
                </>
              )}
              <div className="quantity">
                <strong>{l.quantity}</strong>
                <div dir="ltr">
                  <button
                    type="button"
                    aria-label={l.decrease}
                    disabled={quantity === 1}
                    onClick={() => update({ quantity: quantity - 1 })}
                  >
                    −
                  </button>
                  <motion.span
                    key={quantity}
                    initial={reduced ? false : { scale: 0.78, opacity: 0.5 }}
                    animate={reduced ? undefined : { scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  >
                    {quantity}
                  </motion.span>
                  <button
                    type="button"
                    aria-label={l.increase}
                    disabled={quantity === 10}
                    onClick={() => update({ quantity: quantity + 1 })}
                  >
                    +
                  </button>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </div>
      {item.soldOut ? (
        <p className="quote-bar">{l.soldOut}</p>
      ) : (
        <div className="quote-bar quote-bar-elevated">
          <div>
            <output aria-live="polite" aria-atomic="true">
              {l.total}{" "}
              <motion.bdi
                key={total}
                initial={reduced ? false : { y: 6, scale: 0.92, opacity: 0.6 }}
                animate={reduced ? undefined : { y: 0, scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 24 }}
              >
                {l.currency.replace("%s", String(total / 100))}
              </motion.bdi>
            </output>
            <p role="status">{feedback || order.notice}</p>
          </div>
          <motion.button
            type="button"
            className="add-food"
            disabled={adding || !ready}
            whileTap={reduced ? undefined : { scale: 0.96 }}
            onClick={(e) => add(e.currentTarget)}
          >
            {adding ? order.added : order.add}
          </motion.button>
        </div>
      )}
    </>
  );
}
