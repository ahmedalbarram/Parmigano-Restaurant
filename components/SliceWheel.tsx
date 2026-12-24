"use client";
import { useRef, useState } from "react";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useCart } from "./Cart";
import { Arrow } from "./Graphics";
import type { Slug } from "@/lib/product";
import type ar from "@/messages/ar.json";

export type WheelItem = {
  id: Slug;
  label: string;
  price: number;
  image: string;
  size: 25 | 32 | null;
};

type Mode = "slices" | "pizza" | "drinks" | "combo";
type Labels = typeof ar.interactive.wheel;

const SLICE_COUNT = 8;
const DEG_PER_SLICE = 360 / SLICE_COUNT; // 45deg

export function SliceWheel({
  slices,
  pizzas,
  drinks,
  labels,
}: {
  slices: WheelItem[];
  pizzas: WheelItem[];
  drinks: WheelItem[];
  labels: Labels;
}) {
  const reduced = useReducedMotion();
  const { change, price, show, order } = useCart();

  const [mode, setMode] = useState<Mode>("slices");
  const [rotation, setRotation] = useState(0);
  const [selected, setSelected] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);

  const wheelRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ angle: number; baseRot: number } | null>(null);
  const rotRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const modeList: Mode[] = ["slices", "pizza", "drinks", "combo"];

  // Build 8 clean wedges for the active wheel mode
  const wedges = Array.from({ length: SLICE_COUNT }, (_, i) => {
    if (mode === "slices") {
      const base = slices[i % slices.length];
      return {
        key: `${base.id}-${i}`,
        label: base.label,
        image: base.image,
        price: base.price,
        wild: i >= slices.length,
        items: [base],
      };
    }
    if (mode === "pizza") {
      const base = pizzas[i % pizzas.length];
      return {
        key: `${base.id}-${i}`,
        label: base.label,
        image: base.image,
        price: base.price,
        wild: false,
        items: [base],
      };
    }
    if (mode === "drinks") {
      const base = drinks[i % drinks.length];
      return {
        key: `${base.id}-${i}`,
        label: base.label,
        image: base.image,
        price: base.price,
        wild: false,
        items: [base],
      };
    }
    // Combo mode: Pizza + Slice + Drink
    const p = pizzas[i % pizzas.length];
    const s = slices[i % slices.length];
    const d = drinks[i % drinks.length];
    return {
      key: `combo-${p.id}-${i}`,
      label: p.label,
      image: p.image,
      price: p.price + s.price + d.price,
      wild: true,
      items: [p, s, d],
    };
  });

  function switchMode(next: Mode) {
    if (spinning || next === mode) return;
    setMode(next);
    setSelected(0);
    setAddedFlash(false);
    rotRef.current = 0;
    setRotation(0);
  }

  function angleFromPointer(e: React.PointerEvent) {
    const el = wheelRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
  }

  function indexAtRotation(deg: number) {
    const norm = (((-deg + DEG_PER_SLICE / 2) % 360) + 360) % 360;
    return Math.floor(norm / DEG_PER_SLICE) % SLICE_COUNT;
  }

  function spin(extraTurns = 4, targetIdx?: number) {
    if (spinning) return;
    const idx = targetIdx ?? Math.floor(Math.random() * SLICE_COUNT);
    if (reduced) {
      setSelected(idx);
      setRotation(-idx * DEG_PER_SLICE);
      rotRef.current = -idx * DEG_PER_SLICE;
      return;
    }
    setSpinning(true);
    setAddedFlash(false);
    const currentNorm = ((rotRef.current % 360) + 360) % 360;
    const targetNorm = (((-idx * DEG_PER_SLICE) % 360) + 360) % 360;
    const delta = ((targetNorm - currentNorm + 360) % 360) + 360 * extraTurns;
    const nextRot = rotRef.current + delta;
    rotRef.current = nextRot;
    setRotation(nextRot);

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setSelected(idx);
      setSpinning(false);
    }, 3250);
  }

  function onPointerDown(e: React.PointerEvent) {
    if (spinning) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragStart.current = {
      angle: angleFromPointer(e),
      baseRot: rotRef.current,
    };
    setDragging(true);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragStart.current || spinning) return;
    const current = angleFromPointer(e);
    const nextRot =
      dragStart.current.baseRot + (current - dragStart.current.angle);
    rotRef.current = nextRot;
    setRotation(nextRot);
  }

  function onPointerUp() {
    if (!dragStart.current) return;
    const moved = Math.abs(rotRef.current - dragStart.current.baseRot);
    dragStart.current = null;
    setDragging(false);
    if (moved > 18) {
      const landed = indexAtRotation(rotRef.current);
      if (reduced) {
        setSelected(landed);
      } else {
        spin(2, (landed + Math.floor(Math.random() * 3)) % SLICE_COUNT);
      }
    }
  }

  const active = wedges[selected];

  function addActive() {
    let failed: string | null = null;
    for (const item of active.items) {
      const err = change({
        type: "add",
        line: { id: item.id, size: item.size, extras: [], quantity: 1 },
      });
      if (err) failed = order[err];
    }
    if (failed) {
      show(failed);
      return;
    }
    setAddedFlash(true);
    show(order.added + " · " + active.label);
    window.setTimeout(() => setAddedFlash(false), 1200);
  }

  return (
    <section
      className="wrap ix-section ix-wheel-section"
      aria-labelledby="wheel-title"
    >
      <div className="ix-head wheel-head-row">
        <div>
          <span className="ix-eyebrow">{labels.eyebrow}</span>
          <h2 id="wheel-title">{labels.title}</h2>
          <p className="ix-sub">{labels.subtitle}</p>
        </div>

        {/* Mode Switcher: Slices / Pizzas / Drinks / Full Combo */}
        <div
          className="wheel-mode-tabs"
          role="tablist"
          aria-label={labels.eyebrow}
        >
          {modeList.map((m) => {
            const isActive = mode === m;
            return (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={isActive}
                className="wheel-mode-btn"
                disabled={spinning}
                onClick={() => switchMode(m)}
              >
                {isActive && !reduced && (
                  <motion.span
                    layoutId="wheel-mode-pill"
                    className="wheel-mode-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="wheel-mode-text">{labels.modes[m]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="wheel-layout">
        <div className="wheel-stage">
          <div className="wheel-pointer" aria-hidden="true">
            <svg viewBox="0 0 36 42" fill="none">
              <path
                d="M18 40 3 11A15 15 0 0 1 33 11Z"
                fill="var(--tomato)"
                stroke="var(--butter)"
                strokeWidth="3"
              />
              <circle cx="18" cy="14" r="4" fill="var(--butter)" />
            </svg>
          </div>

          <div
            ref={wheelRef}
            className="wheel-disc"
            data-mode={mode}
            role="presentation"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning
                ? "transform 3.2s cubic-bezier(0.14, 0.88, 0.22, 1)"
                : dragging
                  ? "none"
                  : "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <div className="wheel-crust" aria-hidden="true" />
            {wedges.map((w, i) => (
              <div
                key={w.key}
                className="wheel-wedge-thumb"
                style={{
                  transform: `rotate(${i * DEG_PER_SLICE}deg)`,
                }}
                aria-hidden="true"
              >
                <div
                  className="wheel-thumb-bubble"
                  style={{ transform: `rotate(${-i * DEG_PER_SLICE - rotation}deg)` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized transparent thumbnail */}
                  <img src={w.image} width="54" height="44" alt="" />
                </div>
              </div>
            ))}
            <div className="wheel-hub" aria-hidden="true">
              <span>FORN</span>
            </div>
          </div>

          <p className="wheel-hint">{labels.dragHint}</p>
        </div>

        <div className="wheel-panel">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${mode}-${active.key}`}
              className="wheel-result-card"
              initial={reduced ? false : { opacity: 0, y: 18, scale: 0.96 }}
              animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              {(active.wild || mode === "combo") && (
                <span className="wheel-wild-badge">
                  ★ {mode === "combo" ? labels.modes.combo : labels.pick}
                </span>
              )}

              {mode === "combo" ? (
                <div className="wheel-combo-strip">
                  {active.items.map((it) => (
                    <div key={it.id} className="wheel-combo-item">
                      {/* eslint-disable-next-line @next/next/no-img-element -- combo thumbnail */}
                      <img src={it.image} width="84" height="68" alt={it.label} />
                      <span>{it.label}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="wheel-result-media">
                  {/* eslint-disable-next-line @next/next/no-img-element -- transparent menu item WebP */}
                  <img
                    src={active.image}
                    width="320"
                    height="256"
                    alt={active.label}
                  />
                </div>
              )}

              <h3>
                {mode === "combo"
                  ? active.items.map((x) => x.label).join(" + ")
                  : active.label}
              </h3>
              <bdi className="wheel-price">{price(active.price)}</bdi>
              <div className="wheel-btn-row">
                <button
                  type="button"
                  className="cta wheel-spin-btn"
                  disabled={spinning}
                  onClick={() => spin(4)}
                >
                  {spinning ? labels.spinning : labels.spin}
                </button>
                <button
                  type="button"
                  className="ix-add-btn"
                  disabled={spinning}
                  onClick={addActive}
                >
                  {addedFlash
                    ? labels.added
                    : mode === "combo"
                      ? labels.addCombo
                      : labels.add}
                  {!addedFlash && <Arrow />}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
