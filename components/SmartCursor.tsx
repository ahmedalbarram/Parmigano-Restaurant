"use client";
import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function SmartCursor({
  labels,
}: {
  labels: { view: string; drag: string; lift: string };
}) {
  const reduced = useReducedMotion();
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);
  const x = useSpring(rawX, { stiffness: 420, damping: 32, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 420, damping: 32, mass: 0.4 });

  useEffect(() => {
    if (reduced) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setEnabled(fine.matches);
    sync();
    fine.addEventListener("change", sync);
    return () => fine.removeEventListener("change", sync);
  }, [reduced]);

  useEffect(() => {
    if (!enabled) return;

    function detect(target: EventTarget | null) {
      if (!(target instanceof Element)) return "";
      if (target.closest(".pizza-drop-zone, .topping-chip, .wheel-disc")) {
        return labels.drag;
      }
      if (target.closest("#cheese-pull .pull-stage")) {
        return labels.lift;
      }
      if (
        target.closest(
          "a.dish, a.menu-dish, a.showcase-card, .mosaic-link",
        )
      ) {
        return labels.view;
      }
      return "";
    }

    function onMove(e: PointerEvent) {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      const next = detect(e.target);
      setLabel((prev) => (prev === next ? prev : next));
    }

    function onLeave() {
      setLabel("");
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, labels.drag, labels.lift, labels.view, rawX, rawY]);

  if (!enabled || reduced) return null;

  return (
    <motion.div
      className="smart-cursor"
      aria-hidden="true"
      style={{ x, y }}
      data-active={label ? "true" : undefined}
    >
      <AnimatePresence mode="wait">
        {label && (
          <motion.span
            key={label}
            className="smart-cursor-pill"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
