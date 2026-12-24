"use client";
import { useState } from "react";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useCart } from "./Cart";
import { Arrow } from "./Graphics";
import type { Slug } from "@/lib/product";
import type ar from "@/messages/ar.json";

export type PartyPizza = {
  id: Slug;
  label: string;
  price32: number;
  image: string;
};

type Mood = "light" | "classic" | "feast";
type Labels = typeof ar.interactive.party;

const MOOD_FACTOR: Record<Mood, number> = {
  light: 0.28,
  classic: 0.42,
  feast: 0.6,
};

export function PartyCalculator({
  labels,
  pizzas: pizzaOptions,
  sliceItem,
  drinkItems,
}: {
  labels: Labels;
  pizzas: PartyPizza[];
  sliceItem: { id: Slug; label: string; price: number; image: string };
  drinkItems: {
    cola: { id: Slug; label: string; price: number; image: string };
    lemonade: { id: Slug; label: string; price: number; image: string };
  };
}) {
  const reduced = useReducedMotion();
  const { change, open, price, show, order } = useCart();
  const [guests, setGuests] = useState(6);
  const [mood, setMood] = useState<Mood>("classic");
  const [flavorId, setFlavorId] = useState<Slug>(
    pizzaOptions[0]?.id ?? "margherita",
  );
  const [done, setDone] = useState(false);

  const selectedPizza =
    pizzaOptions.find((p) => p.id === flavorId) ?? pizzaOptions[0];

  const rawPizzas = guests * MOOD_FACTOR[mood];
  const pizzas = Math.min(10, Math.max(1, Math.floor(rawPizzas)));
  const extraSlices = Math.min(
    6,
    Math.round((rawPizzas - Math.floor(rawPizzas)) * 4),
  );
  const colaQty = Math.min(10, guests);
  const lemonQty = Math.max(0, guests - colaQty);
  const drinks = colaQty + lemonQty;

  const estimatedTotal =
    pizzas * selectedPizza.price32 +
    extraSlices * sliceItem.price +
    colaQty * drinkItems.cola.price +
    lemonQty * drinkItems.lemonade.price;
  const perPerson = Math.round(estimatedTotal / guests);

  function fillCart() {
    const queue = [
      {
        id: selectedPizza.id,
        size: 32 as const,
        extras: [],
        quantity: pizzas,
      },
      ...(extraSlices > 0
        ? [
            {
              id: sliceItem.id,
              size: null,
              extras: [],
              quantity: extraSlices,
            },
          ]
        : []),
      {
        id: drinkItems.cola.id,
        size: null,
        extras: [],
        quantity: colaQty,
      },
      ...(lemonQty > 0
        ? [
            {
              id: drinkItems.lemonade.id,
              size: null,
              extras: [],
              quantity: lemonQty,
            },
          ]
        : []),
    ];
    let failed: string | null = null;
    for (const line of queue) {
      const err = change({ type: "add", line });
      if (err) failed = order[err];
    }
    if (failed) {
      show(failed);
      return;
    }
    setDone(true);
    show(labels.filled);
    open();
    window.setTimeout(() => setDone(false), 1800);
  }

  return (
    <section
      className="wrap ix-section ix-party-section"
      aria-labelledby="party-title"
    >
      <motion.div
        className="party-card"
        initial={reduced ? false : { opacity: 0, y: 28 }}
        whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.16 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="party-controls">
          <div className="ix-head party-head">
            <span className="ix-eyebrow">{labels.eyebrow}</span>
            <h2 id="party-title">{labels.title}</h2>
            <p className="ix-sub">{labels.subtitle}</p>
          </div>

          {/* Step 1: Guests count */}
          <div className="party-field">
            <div className="party-field-top">
              <label htmlFor="party-guests-range">{labels.people}</label>
              <motion.strong
                key={guests}
                className="party-guests-badge"
                initial={reduced ? false : { scale: 0.82 }}
                animate={reduced ? undefined : { scale: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 20 }}
              >
                <bdi>{guests}</bdi> {labels.guest}
              </motion.strong>
            </div>
            <div className="party-slider-row">
              <button
                type="button"
                className="party-step-btn"
                aria-label="-"
                disabled={guests <= 2}
                onClick={() => setGuests((g) => Math.max(2, g - 1))}
              >
                −
              </button>
              <input
                id="party-guests-range"
                type="range"
                min={2}
                max={20}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
              />
              <button
                type="button"
                className="party-step-btn"
                aria-label="+"
                disabled={guests >= 20}
                onClick={() => setGuests((g) => Math.min(20, g + 1))}
              >
                +
              </button>
            </div>
          </div>

          {/* Step 2: Hunger mood */}
          <div className="party-field">
            <span className="party-label">{labels.mood}</span>
            <div
              className="party-mood-grid"
              role="group"
              aria-label={labels.mood}
            >
              {(["light", "classic", "feast"] as const).map((m) => {
                const active = mood === m;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={active}
                    className="party-mood-btn"
                    onClick={() => setMood(m)}
                  >
                    {active && !reduced && (
                      <motion.span
                        layoutId="party-mood-pill"
                        className="party-mood-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}
                    <span className="party-mood-text">{labels.moods[m]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Favorite pizza flavor picker (all catalog pizzas) */}
          <div className="party-field">
            <span className="party-label">{labels.flavorTitle}</span>
            <div
              className="party-flavor-grid"
              role="group"
              aria-label={labels.flavorTitle}
            >
              {pizzaOptions.map((p) => {
                const active = p.id === flavorId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={active}
                    className="party-flavor-chip"
                    onClick={() => setFlavorId(p.id)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- transparent menu pizza thumbnail */}
                    <img src={p.image} width="32" height="26" alt="" />
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="party-summary">
          {/* Live animated preview of chosen pizza */}
          <div className="party-hero-preview">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedPizza.id}
                className="party-preview-inner"
                initial={reduced ? false : { opacity: 0, scale: 0.84, rotate: -12 }}
                animate={reduced ? undefined : { opacity: 1, scale: 1, rotate: 0 }}
                exit={reduced ? undefined : { opacity: 0, scale: 0.86, rotate: 10 }}
                transition={{ type: "spring", stiffness: 280, damping: 22 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- selected pizza preview */}
                <img
                  src={selectedPizza.image}
                  width="220"
                  height="176"
                  alt={selectedPizza.label}
                />
                <div className="party-preview-copy">
                  <strong>{selectedPizza.label}</strong>
                  <span>
                    {labels.pairedWith}: {sliceItem.label} ·{" "}
                    {drinkItems.cola.label}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="party-counts">
            <motion.div
              key={`p-${pizzas}`}
              className="party-count-tile"
              initial={reduced ? false : { scale: 0.86, opacity: 0.6 }}
              animate={reduced ? undefined : { scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 22 }}
            >
              <strong>{pizzas}</strong>
              <span>{labels.pizzas}</span>
            </motion.div>
            <motion.div
              key={`s-${extraSlices}`}
              className="party-count-tile"
              initial={reduced ? false : { scale: 0.86, opacity: 0.6 }}
              animate={reduced ? undefined : { scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 22 }}
            >
              <strong>{extraSlices}</strong>
              <span>{labels.slices}</span>
            </motion.div>
            <motion.div
              key={`d-${drinks}`}
              className="party-count-tile"
              initial={reduced ? false : { scale: 0.86, opacity: 0.6 }}
              animate={reduced ? undefined : { scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 22 }}
            >
              <strong>{drinks}</strong>
              <span>{labels.drinks}</span>
            </motion.div>
          </div>

          <div className="party-total-row">
            <div>
              <span>{labels.total}</span>
              <small>
                <bdi>{price(perPerson)}</bdi> · {labels.perPerson}
              </small>
            </div>
            <motion.bdi
              key={estimatedTotal}
              className="party-total-num"
              initial={reduced ? false : { y: 8, scale: 0.94, opacity: 0.6 }}
              animate={reduced ? undefined : { y: 0, scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 360, damping: 22 }}
            >
              {price(estimatedTotal)}
            </motion.bdi>
          </div>

          <motion.button
            type="button"
            className="cta party-fill-btn"
            whileTap={reduced ? undefined : { scale: 0.97 }}
            onClick={fillCart}
          >
            {done ? labels.filled : labels.fillCart}
            <Arrow />
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
}
