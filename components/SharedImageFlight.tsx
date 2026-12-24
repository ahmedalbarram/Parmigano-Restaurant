"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type FlightPayload = {
  id: number;
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export function triggerSharedImageFlight(imgEl: HTMLImageElement | null) {
  if (!imgEl || typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = imgEl.getBoundingClientRect();
  if (r.width < 20 || r.height < 20) return;
  const src = imgEl.currentSrc || imgEl.src;
  if (!src) return;
  window.dispatchEvent(
    new CustomEvent("parmejano:fly", {
      detail: {
        id: Date.now(),
        src,
        x: r.left,
        y: r.top,
        w: r.width,
        h: r.height,
      },
    }),
  );
}

export function SharedImageFlight() {
  const reduced = useReducedMotion();
  const [flight, setFlight] = useState<FlightPayload | null>(null);

  useEffect(() => {
    if (reduced) return;
    const onFly = (e: Event) => {
      const detail = (e as CustomEvent<FlightPayload>).detail;
      if (!detail?.src) return;
      setFlight(detail);
      window.setTimeout(() => {
        setFlight((cur) => (cur?.id === detail.id ? null : cur));
      }, 540);
    };
    window.addEventListener("parmejano:fly", onFly);
    return () => window.removeEventListener("parmejano:fly", onFly);
  }, [reduced]);

  if (reduced) return null;

  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const targetSize = Math.min(340, vw * 0.56);
  const targetX = vw / 2 - targetSize / 2;
  const targetY = Math.max(96, vh * 0.36 - targetSize / 2);

  return (
    <AnimatePresence>
      {flight ? (
        <motion.div
          key={flight.id}
          className="sef-overlay"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.img
            src={flight.src}
            alt=""
            className="sef-img"
            initial={{
              left: flight.x,
              top: flight.y,
              width: flight.w,
              height: flight.h,
              scale: 1,
              opacity: 1,
              rotate: 0,
            }}
            animate={{
              left: targetX,
              top: targetY,
              width: targetSize,
              height: targetSize,
              scale: 1.04,
              opacity: 0.92,
              rotate: -4,
            }}
            exit={{ opacity: 0, scale: 1.12 }}
            transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
