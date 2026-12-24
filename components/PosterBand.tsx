"use client";
import { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function PosterBand({
  leftWord,
  rightWord,
  alt,
}: {
  leftWord: string;
  rightWord: string;
  alt: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  const rotate = useTransform(smooth, [0, 1], [-45, 75]);
  const scale = useTransform(smooth, [0, 0.5, 1], [0.9, 1.06, 0.94]);
  const leftShift = useTransform(smooth, [0, 1], [-18, 18]);
  const rightShift = useTransform(smooth, [0, 1], [18, -18]);

  return (
    <div ref={ref} className="poster-band">
      <div className="wrap poster-band-inner">
        <motion.span
          className="poster-word poster-word-start"
          style={reduced ? undefined : { x: leftShift }}
          aria-hidden="true"
        >
          {leftWord}
        </motion.span>

        <motion.div
          className="poster-pie-hub"
          style={reduced ? undefined : { rotate, scale }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized transparent WebP */}
          <img
            src="/images/menu-margherita-640.webp"
            srcSet="/images/menu-margherita-320.webp 320w, /images/menu-margherita-640.webp 640w"
            sizes="(max-width:759px) 44vw, 300px"
            width="640"
            height="512"
            loading="lazy"
            alt={alt}
            draggable={false}
          />
        </motion.div>

        <motion.span
          className="poster-word poster-word-end"
          style={reduced ? undefined : { x: rightShift }}
          aria-hidden="true"
        >
          {rightWord}
        </motion.span>
      </div>
    </div>
  );
}
