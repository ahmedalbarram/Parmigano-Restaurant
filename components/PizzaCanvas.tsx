"use client";
import { useId, useRef, useState } from "react";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import {
  builderSizes,
  builderSauces,
  type BuilderSize,
  type BuilderCrust,
  type BuilderSauce,
  type BuilderCheese,
  type BuilderTopping,
  type PlacedTopping,
} from "@/lib/builder";
import { ToppingArt } from "./ToppingArt";

export type BakePhase = "design" | "baking" | "ready";

type Ripple = { id: number; x: number; y: number };

const CHEESE_SPOTS = [
  { x: 34, y: 31, rx: 9.5, ry: 7.2, rot: -18 },
  { x: 64, y: 30, rx: 8.8, ry: 6.8, rot: 22 },
  { x: 48, y: 46, rx: 10.5, ry: 8.2, rot: 10 },
  { x: 30, y: 54, rx: 8.5, ry: 6.5, rot: 35 },
  { x: 69, y: 52, rx: 9.2, ry: 7.1, rot: -26 },
  { x: 42, y: 69, rx: 8.4, ry: 6.2, rot: -8 },
  { x: 60, y: 68, rx: 9.1, ry: 6.7, rot: 14 },
  { x: 50, y: 27, rx: 7.4, ry: 5.5, rot: 6 },
  { x: 52, y: 60, rx: 7.8, ry: 5.8, rot: -15 },
  { x: 38, y: 42, rx: 6.8, ry: 5.2, rot: 40 },
  { x: 62, y: 41, rx: 7.1, ry: 5.3, rot: -30 },
  { x: 48, y: 74, rx: 6.6, ry: 4.8, rot: 8 },
];

const LEOPARD_SPOTS = [
  { cx: 50, cy: 8.5, r: 2.3 },
  { cx: 70, cy: 13.5, r: 1.9 },
  { cx: 85, cy: 27, r: 2.5 },
  { cx: 91, cy: 48, r: 2.1 },
  { cx: 86, cy: 69, r: 2.4 },
  { cx: 72, cy: 85, r: 2.0 },
  { cx: 51, cy: 91.5, r: 2.6 },
  { cx: 29, cy: 86, r: 2.1 },
  { cx: 14, cy: 71, r: 2.4 },
  { cx: 8.5, cy: 50, r: 2.0 },
  { cx: 14.5, cy: 29, r: 2.3 },
  { cx: 29, cy: 14, r: 2.0 },
  { cx: 40, cy: 10.5, r: 1.4 },
  { cx: 79, cy: 20, r: 1.5 },
  { cx: 89, cy: 59, r: 1.6 },
  { cx: 61, cy: 89, r: 1.5 },
  { cx: 20, cy: 79, r: 1.6 },
  { cx: 10.5, cy: 39, r: 1.5 },
];

const EMBERS = [
  { left: "12%", delay: "0s", dur: "3.2s", size: "5px" },
  { left: "24%", delay: "0.7s", dur: "2.8s", size: "4px" },
  { left: "36%", delay: "1.4s", dur: "3.6s", size: "6px" },
  { left: "52%", delay: "0.3s", dur: "2.9s", size: "4px" },
  { left: "66%", delay: "1.1s", dur: "3.3s", size: "5px" },
  { left: "78%", delay: "1.8s", dur: "2.7s", size: "4px" },
  { left: "88%", delay: "0.5s", dur: "3.5s", size: "5px" },
];

export function PizzaCanvas({
  size,
  crust,
  sauce,
  cheese,
  placed,
  toppingCount,
  toppingsLabel,
  phase,
  bakeProgress,
  pizzaName,
  dropPrompt,
  tempLabel,
  readyBadge,
  showSlices,
  onDropTopping,
}: {
  size: BuilderSize;
  crust: BuilderCrust;
  sauce: BuilderSauce;
  cheese: BuilderCheese;
  placed: PlacedTopping[];
  toppingCount: number;
  toppingsLabel: string;
  phase: BakePhase;
  bakeProgress: number;
  pizzaName: string;
  dropPrompt: string;
  tempLabel: string;
  readyBadge: string;
  showSlices: boolean;
  onDropTopping: (id: BuilderTopping, nx: number, ny: number) => void;
}) {
  const reduced = useReducedMotion();
  const zoneRef = useRef<HTMLDivElement>(null);
  const rippleId = useRef(0);
  const [dragOver, setDragOver] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const sizeObj = builderSizes.find((s) => s.id === size) ?? builderSizes[1];
  const isBaked = phase === "ready";
  const isBaking = phase === "baking";

  function triggerRipple(nx: number, ny: number) {
    if (reduced) return;
    const id = ++rippleId.current;
    setRipples((prev) => [...prev.slice(-4), { id, x: nx, y: ny }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 620);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const id = e.dataTransfer.getData("text/forn-topping") as BuilderTopping;
    if (!id || !zoneRef.current || phase !== "design") return;
    const rect = zoneRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const rawY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    const dist = Math.hypot(rawX, rawY);
    const maxR = 0.66;
    const nx = dist > maxR ? (rawX / dist) * maxR : rawX;
    const ny = dist > maxR ? (rawY / dist) * maxR : rawY;
    triggerRipple(nx, ny);
    onDropTopping(id, nx, ny);
  }

  return (
    <div
      className="builder-stage"
      data-phase={phase}
      data-drag-over={dragOver ? "true" : undefined}
    >
      {/* Atmospheric Brick Oven Arch + Fire Glow + Floating Embers */}
      <div className="oven-chamber" aria-hidden="true">
        <div className="oven-arch-ring" />
        <div className="oven-glow" />
        <div className="oven-heat-halo" />

        {!reduced && (
          <div className="oven-embers">
            {EMBERS.map((e, i) => (
              <span
                key={i}
                className="ember-spark"
                style={{
                  left: e.left,
                  width: e.size,
                  height: e.size,
                  animationDelay: e.delay,
                  animationDuration: e.dur,
                }}
              />
            ))}
          </div>
        )}

        <AnimatePresence>
          {isBaking && (
            <motion.div
              className="oven-flames"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              transition={{ duration: 0.35 }}
            >
              <svg viewBox="0 0 320 130" className="oven-flames-svg">
                <path
                  className="flame-a"
                  d="M12 130 C4 84 32 62 38 22 C54 58 76 54 70 96 C84 78 102 88 96 130Z"
                  fill="#ff6a14"
                />
                <path
                  className="flame-b"
                  d="M220 130 C212 86 242 66 248 20 C264 58 286 50 280 94 C296 76 314 86 308 130Z"
                  fill="#ff4e14"
                />
                <path
                  className="flame-c"
                  d="M88 130 C96 90 120 72 130 42 C142 74 166 64 172 36 C184 72 206 80 216 130Z"
                  fill="#ffd06b"
                  opacity="0.92"
                />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Top HUD Pills */}
      <div className="stage-hud" aria-hidden="true">
        <div className="stage-hud-group">
          <span className="stage-hud-pill" dir="ltr">
            {size} cm
          </span>
          <span className="stage-hud-pill stage-hud-count">
            {toppingCount} {toppingsLabel}
          </span>
        </div>
        <span className="stage-hud-pill stage-hud-temp" dir="ltr">
          <span className="temp-dot" data-hot={isBaking || isBaked} />
          {isBaking ? `${Math.round(280 + bakeProgress * 1.7)}°C` : tempLabel}
        </span>
      </div>

      {/* Interactive Drop Zone + Animated Peel & Pizza */}
      <div
        ref={zoneRef}
        className="pizza-drop-zone"
        onDragOver={(e) => {
          if (phase !== "design") return;
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
          if (!dragOver) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        {/* Rotating Orbit Guide */}
        <div className="builder-orbit-guide" aria-hidden="true" />

        {/* Wooden Serving Peel Handle */}
        <motion.div
          className="pizza-peel"
          aria-hidden="true"
          animate={
            reduced
              ? undefined
              : isBaking
                ? { y: -12, scale: 0.92 }
                : isBaked
                  ? { y: 4, scale: 1.01 }
                  : { y: 0, scale: 1 }
          }
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Ready Golden Celebration Ring */}
        <AnimatePresence>
          {isBaked && !reduced && (
            <motion.div
              className="ready-halo"
              aria-hidden="true"
              initial={{ scale: 0.72, opacity: 0.95 }}
              animate={{ scale: 1.24, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
        </AnimatePresence>

        {/* Celebration Sparkles when Ready */}
        <AnimatePresence>
          {isBaked && !reduced && (
            <motion.div
              className="ready-sparkles"
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <span className="sparkle sp1">✦</span>
              <span className="sparkle sp2">✧</span>
              <span className="sparkle sp3">✦</span>
              <span className="sparkle sp4">✧</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          className="pizza-assembly"
          animate={
            reduced
              ? undefined
              : isBaking
                ? {
                    scale: sizeObj.scale * 0.87,
                    rotate: [0, 90, 180, 270, 360],
                    y: -12,
                  }
                : isBaked
                  ? {
                      scale: sizeObj.scale * 1.04,
                      rotate: 0,
                      y: 0,
                    }
                  : {
                      scale: sizeObj.scale,
                      rotate: 0,
                      y: 0,
                    }
          }
          transition={
            isBaking
              ? {
                  rotate: {
                    duration: 2.8,
                    repeat: Infinity,
                    ease: "linear",
                  },
                  scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                }
              : {
                  type: "spring",
                  stiffness: 240,
                  damping: 22,
                }
          }
        >
          <PizzaArt {...{crust, sauce, cheese, placed, pizzaName, showSlices, phase}} />
          {/* Drop Impact Ripple Rings */}
          <AnimatePresence>
            {ripples.map((r) => (
              <motion.span
                key={r.id}
                className="drop-ripple"
                style={{
                  left: `${50 + r.x * 50}%`,
                  top: `${50 + r.y * 50}%`,
                }}
                initial={{ scale: 0.2, opacity: 0.9 }}
                animate={{ scale: 2.2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              />
            ))}
          </AnimatePresence>

          {/* Steam Wisps when fresh out of the oven */}
          <AnimatePresence>
            {isBaked && !reduced && (
              <motion.div
                className="pizza-steam"
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <span className="steam-wisp s1" />
                <span className="steam-wisp s2" />
                <span className="steam-wisp s3" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Drop Indicator Ring */}
        <AnimatePresence>
          {dragOver && (
            <motion.div
              className="drop-indicator"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
            >
              <span>{dropPrompt}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Status / Baking Progress */}
      <div className="stage-footer">
        {isBaking ? (
          <div className="bake-progress-wrap" aria-live="polite">
            <div className="bake-progress-track">
              <motion.div
                className="bake-progress-fill"
                style={{ width: `${bakeProgress}%` }}
              />
            </div>
            <span className="bake-progress-pct" dir="ltr">
              {Math.round(bakeProgress)}%
            </span>
          </div>
        ) : isBaked ? (
          <motion.div
            className="ready-banner"
            initial={reduced ? false : { opacity: 0, y: 12, scale: 0.94 }}
            animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
          >
            <span className="ready-chip">✦ {readyBadge}</span>
            <strong>{pizzaName}</strong>
          </motion.div>
        ) : (
          <p className="stage-live-name">{pizzaName}</p>
        )}
      </div>
    </div>
  );
}

export function PizzaArt({
  crust, sauce, cheese, placed, pizzaName, showSlices = false, phase = "ready", still = false,
}: {
  crust: BuilderCrust;
  sauce: BuilderSauce;
  cheese: BuilderCheese;
  placed: PlacedTopping[];
  pizzaName: string;
  showSlices?: boolean;
  phase?: BakePhase;
  still?: boolean;
}) {
  const prefix = useId();
  const motionOff = useReducedMotion();
  const reduced = still || motionOff;
  const sauceObj = builderSauces.find(s => s.id === sauce) ?? builderSauces[0];
  const isBaked = phase === "ready";
  const isBaking = phase === "baking";
  const cheeseCount = cheese === "light" ? 6 : cheese === "extra" || cheese === "four" ? 12 : 9;
  return (
    <>
      {/* Base Dough + Crust SVG */}
      <svg
        viewBox="0 0 100 100"
        className="pizza-svg-base"
        aria-label={pizzaName}
      >
        <defs>
          <radialGradient id={prefix + "crustGrad"} cx="40%" cy="34%" r="64%">
            <stop
              offset="0%"
              stopColor={isBaked ? "#e3ab68" : "#f5dab0"}
            />
            <stop
              offset="74%"
              stopColor={isBaked ? "#c17434" : "#e3ba7c"}
            />
            <stop
              offset="100%"
              stopColor={isBaked ? "#753b16" : "#b88242"}
            />
          </radialGradient>
          <radialGradient id={prefix + "sauceGrad"} cx="45%" cy="42%" r="58%">
            <stop offset="0%" stopColor={sauceObj.accent} />
            <stop offset="100%" stopColor={sauceObj.color} />
          </radialGradient>
          <radialGradient id={prefix + "sheenGrad"} cx="32%" cy="26%" r="50%">
            <stop offset="0%" stopColor="#fff8e8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#fff8e8" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer dough rim */}
        <circle cx="50" cy="50" r="47.5" fill={"url(#" + prefix + "crustGrad)"} />
        {/* Inner dough shadow depth */}
        <circle
          cx="50"
          cy="50"
          r="39.8"
          fill="none"
          stroke="rgba(60, 26, 8, 0.28)"
          strokeWidth="2.4"
        />

        {/* Garlic herb shimmer on rim */}
        {crust === "garlic" && (
          <circle
            cx="50"
            cy="50"
            r="43.5"
            fill="none"
            stroke="#f5e396"
            strokeWidth="3.2"
            strokeDasharray="3 5"
            opacity="0.78"
          />
        )}

        {/* Cheese stuffed rim indicator */}
        {crust === "stuffed" && (
          <circle
            cx="50"
            cy="50"
            r="44.2"
            fill="none"
            stroke="#fff4d1"
            strokeWidth="4.4"
            opacity="0.86"
          />
        )}

        {/* Leopard charring intensifies when baked */}
        <g
          className="leopard-spots"
          style={{
            opacity: isBaked ? 0.94 : isBaking ? 0.72 : 0.28,
            transition: "opacity 1.1s ease",
          }}
        >
          {LEOPARD_SPOTS.map((s, i) => (
            <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#24140d" />
          ))}
        </g>

        {/* Sauce Layer */}
        <circle cx="50" cy="50" r="38.5" fill={"url(#" + prefix + "sauceGrad)"} />
        {/* Sauce spiral texture */}
        <path
          d="M50 50 m -8 0 a 8 8 0 1 0 16 0 a 15 15 0 1 0 -30 0 a 22 22 0 1 0 44 0"
          fill="none"
          stroke="#000000"
          strokeWidth="1"
          opacity="0.09"
        />

        {/* Cheese Islands */}
        <g className="cheese-layer">
          {CHEESE_SPOTS.slice(0, cheeseCount).map((spot, i) => {
            const fill =
              cheese === "four"
                ? i % 3 === 0
                  ? "#f5d76e"
                  : i % 3 === 1
                    ? "#fff7e2"
                    : "#dbe5d1"
                : isBaked
                  ? "#fce9b8"
                  : "#fff9eb";
            return (
              <ellipse
                key={i}
                cx={spot.x}
                cy={spot.y}
                rx={spot.rx * (cheese === "extra" ? 1.18 : 1)}
                ry={spot.ry * (cheese === "extra" ? 1.16 : 1)}
                fill={fill}
                opacity={isBaked ? 0.97 : 0.9}
                transform={`rotate(${spot.rot} ${spot.x} ${spot.y})`}
                style={{ transition: "fill 0.6s ease, opacity 0.6s ease" }}
              />
            );
          })}
        </g>

        {/* Subtle top light sheen */}
        <circle cx="50" cy="50" r="46" fill={"url(#" + prefix + "sheenGrad)"} />

        {/* Optional 8-Slice Cut Guide Overlay */}
        {showSlices && (
          <g
            className="slice-guide-lines"
            stroke="#fff4df"
            strokeWidth="0.65"
            strokeDasharray="2.2 2.2"
            opacity="0.72"
          >
            <line x1="50" y1="3" x2="50" y2="97" />
            <line x1="3" y1="50" x2="97" y2="50" />
            <line x1="16.8" y1="16.8" x2="83.2" y2="83.2" />
            <line x1="83.2" y1="16.8" x2="16.8" y2="83.2" />
          </g>
        )}
      </svg>

      {/* Animated Dropped Toppings Layer */}
      <div className="toppings-overlay">
        <AnimatePresence>
          {placed.map((item) => (
            <motion.div
              key={item.uid}
              className="placed-topping"
              style={{
                left: `${50 + item.x * 50}%`,
                top: `${50 + item.y * 50}%`,
                ...(reduced ? { rotate: item.rot, scale: item.scale } : {}),
              }}
              initial={
                reduced
                  ? false
                  : {
                      scale: 2.2,
                      opacity: 0,
                      y: -52,
                      rotate: item.rot - 48,
                    }
              }
              animate={
                reduced
                  ? undefined
                  : {
                      scale: item.scale,
                      opacity: 1,
                      y: 0,
                      rotate: item.rot,
                    }
              }
              exit={
                reduced
                  ? undefined
                  : {
                      scale: 0.35,
                      opacity: 0,
                      transition: { duration: 0.18 },
                    }
              }
              transition={{
                type: "spring",
                stiffness: 330,
                damping: 18,
                mass: 0.62,
              }}
            >
              <ToppingArt id={item.id} baked={isBaked || isBaking} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </>
  );
}
