"use client";
import { RecipeArt, recipeSummary } from "./RecipeArt";
import { buildRecipeUrl } from "@/lib/builder";
import { useState } from "react";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useCart } from "./Cart";
import { lineKey, amount, type Line, type CartAction } from "@/lib/cart";
import { extraIds, extras } from "@/lib/product";
import { sizes } from "@/lib/catalog";
import { findParmejanoProduct, parmejanoToppings } from "@/lib/parmejano";
import { parmejanoImageFor } from "@/lib/parmejano-images";

type Edit = { editing: string; setEditing: (key: string) => void };
export function BagLines({
  editing,
  setEditing,
  amounts,
}: Edit & { amounts?: number[] }) {
  const { lines, amounts: cartAmounts } = useCart();
  return (
    <ul className="bag-lines">
      <AnimatePresence initial={false}>
        {lines.map((line, index) => (
          <CartItem
            key={lineKey(line)}
            line={line}
            index={index}
            editing={editing}
            setEditing={setEditing}
            quoted={(amounts ?? cartAmounts)?.[index]}
          />
        ))}
      </AnimatePresence>
    </ul>
  );
}
function CartItem({
  line,
  index,
  editing,
  setEditing,
  quoted,
}: Edit & { line: Line; index: number; quoted?: number }) {
  const reduced = useReducedMotion();
  const { builder, root, names, extraNames, order: l, price, change } = useCart();
  const [draft, setDraft] = useState(line);
  const [error, setError] = useState("");
  const key = lineKey(line);
  const active = editing === key;
  const isAr = root.startsWith("/ar");
  const pmjProduct = line.id === "parmejano" ? findParmejanoProduct(line.slug) : null;
  const name =
    line.id === "custom"
      ? line.recipe.name
      : line.id === "parmejano"
        ? pmjProduct
          ? isAr
            ? pmjProduct.nameAr
            : pmjProduct.nameEn
          : line.slug
        : names[line.id];
  function commit(action: CartAction) {
    const fail = change(action);
    if (fail) {
      setError(l[fail]);
      return;
    }
    setError("");
    setEditing("");
  }
  function adjust(delta: number) {
    if (active) setDraft({ ...draft, quantity: draft.quantity + delta });
    else
      commit({
        type: "edit",
        previous: line,
        line: { ...line, quantity: line.quantity + delta },
      });
  }
  const current = active ? draft : line;
  return (
    <motion.li
      className="cart-line"
      layout={!reduced}
      initial={reduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
      animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
      exit={
        reduced
          ? undefined
          : { opacity: 0, scale: 0.94, x: 24, transition: { duration: 0.2 } }
      }
      transition={{
        duration: 0.34,
        delay: Math.min(index * 0.05, 0.2),
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="line-summary">
        <div className="line-thumb">
          {line.id === "custom" ? (
            <RecipeArt recipe={line.recipe} />
          ) : line.id === "parmejano" ? (
            <img
              alt=""
              src={parmejanoImageFor(line.slug, pmjProduct?.category ?? "classic-vegetarian")}
              width="100"
              height="80"
              style={{ objectFit: "contain" }}
            />
          ) : (
            <picture>
              <source srcSet={`/images/menu-${line.id}-320.webp`} />
              <img
                alt=""
                src={`/images/menu-${line.id}-320.webp`}
                width="100"
                height="80"
              />
            </picture>
          )}
        </div>
        <div>
          <h3>{name}</h3>
          <p>
            {current.id === "custom"
              ? recipeSummary(current.recipe, builder)
              : current.id === "parmejano"
                ? current.extras
                    .map((tid) => {
                      const found = parmejanoToppings.find((t) => t.id === tid);
                      return found ? (isAr ? found.nameAr : found.nameEn) : tid;
                    })
                    .join(" · ")
                : [
                    current.size ? current.size + " " + l.cm : "",
                    ...current.extras.map((id) => extraNames[id]),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
          </p>
        </div>
        <motion.bdi
          key={line.id === "parmejano" ? quoted : active ? amount(draft) : (quoted ?? amount(line))}
          initial={reduced ? false : { y: 4, opacity: 0.6 }}
          animate={reduced ? undefined : { y: 0, opacity: 1 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          {line.id === "parmejano" && quoted === undefined
            ? "—"
            : price(active ? amount(draft) : (quoted ?? amount(line)))}
        </motion.bdi>
      </div>
      <AnimatePresence initial={false}>
        {active && draft.id !== "custom" && draft.id !== "parmejano" && (
          <motion.div
            className="cart-options"
            initial={reduced ? false : { opacity: 0, y: -8, scale: 0.98 }}
            animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <fieldset>
              <legend>{l.size}</legend>
              {sizes.map((size) => (
                <label key={size}>
                  <input
                    type="radio"
                    name={"edit-" + key}
                    value={size}
                    checked={draft.size === size}
                    onChange={() => setDraft({ ...draft, size })}
                  />
                  {size} {l.cm}
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>{l.extra}</legend>
              {extraIds.map((id) => (
                <label key={id}>
                  <input
                    type="checkbox"
                    value={id}
                    checked={draft.extras.includes(id)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        extras: e.target.checked
                          ? [...draft.extras, id]
                          : draft.extras.filter((x) => x !== id),
                      })
                    }
                  />
                  {extraNames[id]}
                  <bdi>+ {price(extras[id])}</bdi>
                </label>
              ))}
            </fieldset>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="line-actions">
        <div className="counter" dir="ltr">
          <button
            type="button"
            disabled={current.quantity === 1 || (!!editing && !active)}
            aria-label={l.decrease + " " + name}
            onClick={() => adjust(-1)}
          >
            −
          </button>
          <span>{current.quantity}</span>
          <button
            type="button"
            disabled={current.quantity === 10 || (!!editing && !active)}
            aria-label={l.increase + " " + name}
            onClick={() => adjust(1)}
          >
            +
          </button>
        </div>
        {active ? (
          <>
            <button
              type="button"
              className="save-line"
              onClick={() =>
                commit({ type: "edit", previous: line, line: draft })
              }
            >
              {l.save}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing("");
                setError("");
              }}
            >
              {l.cancel}
            </button>
          </>
        ) : (
          <>
            {line.id === "custom" ? (
              <button type="button" disabled={!!editing} className="edit-line"
                onClick={() => {
                  const token = Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
                  try {
                    sessionStorage.setItem("forn.edit." + token, JSON.stringify(line));
                    location.assign(buildRecipeUrl(root.slice(1), line.recipe) +
                      "&edit=" + token + "&qty=" + line.quantity);
                  } catch {
                    setError(l.storage);
                  }
                }}>
                {l.edit}
              </button>
            ) : line.size && (
              <button
                type="button"
                disabled={!!editing}
                className="edit-line"
                onClick={() => {
                  setDraft(line);
                  setEditing(key);
                  setError("");
                }}
              >
                {l.edit}
              </button>
            )}
            <button
              type="button"
              disabled={!!editing}
              className="remove-line"
              aria-label={l.remove + " " + name}
              onClick={() => commit({ type: "remove", previous: line })}
            >
              {l.remove}
            </button>
          </>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
    </motion.li>
  );
}
