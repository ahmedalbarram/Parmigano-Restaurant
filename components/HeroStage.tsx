"use client";
import { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Props = {
  locale: "ar" | "en";
  copyContent: React.ReactNode;
  pizzaBase: React.ReactNode;
  pizzaSlice: React.ReactNode;
  stamp: React.ReactNode;
  rays: React.ReactNode;
  herb: React.ReactNode;
};

export function HeroStage({
  locale,
  copyContent,
  pizzaBase,
  pizzaSlice,
  stamp,
  rays,
  herb,
}: Props) {
  const isRtl = locale === "ar";
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  const p = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.32,
    restDelta: 0.001,
  });

  // Minimal scroll prompt fades away as soon as the user scrolls
  const promptOpacity = useTransform(p, [0, 0.14], [1, 0]);
  const promptY = useTransform(p, [0, 0.16], [0, -18]);

  // Phase 1: Pizza drops smoothly from above into center
  const pieOpacity = useTransform(p, [0.02, 0.18], [0, 1]);
  const pieY = useTransform(p, [0.02, 0.42], ["-56vh", "0vh"]);
  const pieScale = useTransform(p, [0.02, 0.4, 0.78], [0.74, 1.08, 1]);
  const pieRotate = useTransform(
    p,
    [0.02, 0.42, 0.8],
    isRtl ? [-42, -8, -15] : [68, 98, 105],
  );
  // Slide pizza horizontally from center to its resting side in Phase 3
  const pieShiftX = useTransform(
    p,
    [0.02, 0.48, 0.86],
    isRtl ? ["-30%", "-30%", "0%"] : ["30%", "30%", "0%"],
  );

  // Phase 2: Slice pulls smoothly outward as if being freshly cut & lifted
  const sliceX = useTransform(p, [0.36, 0.7], ["0%", "11.5%"]);
  const sliceY = useTransform(p, [0.36, 0.7], ["0%", "8.5%"]);
  const sliceRotate = useTransform(p, [0.36, 0.7], [0, 5.5]);
  const sliceScale = useTransform(p, [0.36, 0.7], [1, 1.04]);

  // Stamp pops onto the poster after the slice cuts away
  const stampOpacity = useTransform(p, [0.44, 0.62], [0, 1]);
  const stampScale = useTransform(p, [0.44, 0.62, 0.74], [1.45, 0.96, 1]);
  const stampRotate = useTransform(p, [0.44, 0.68], [-28, -13]);

  // Decorative rays & herb
  const raysOpacity = useTransform(p, [0.28, 0.5], [0, 1]);
  const raysScale = useTransform(p, [0.28, 0.5], [0.4, 1]);
  const herbOpacity = useTransform(p, [0.64, 0.88], [0, 1]);
  const herbY = useTransform(p, [0.64, 0.88], [28, 0]);

  // Phase 3: Side copy & CTA reveal smoothly next to the pizza
  const copyOpacity = useTransform(p, [0.54, 0.82], [0, 1]);
  const copyX = useTransform(p, [0.54, 0.84], [isRtl ? 46 : -46, 0]);
  const copyY = useTransform(p, [0.54, 0.84], [16, 0]);

  // Progress bar along bottom of hero
  const railScale = useTransform(p, [0, 1], [0, 1]);

  if (reduced) {
    return (
      <section className="hero hero-static">
        <div className="wrap poster">
          <div className="copy">{copyContent}</div>
          <div className="scene">
            <div className="pie">
              {pizzaBase}
              <div className="slice">{pizzaSlice}</div>
            </div>
            {stamp}
            {rays}
            {herb}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={stageRef} className="hero-scroll-stage">
      <div className="hero hero-sticky">
        <motion.div
          className="hero-scroll-cue"
          style={{ opacity: promptOpacity, y: promptY }}
          aria-hidden="true"
        >
          <span className="hero-scroll-line">
            <span className="hero-scroll-dot" />
          </span>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </motion.div>

        <div className="wrap poster poster-choreo">
          <motion.div
            className="copy"
            style={{ opacity: copyOpacity, x: copyX, y: copyY }}
          >
            {copyContent}
          </motion.div>

          <div className="scene">
            <motion.div
              className="pie pie-choreo"
              style={{
                opacity: pieOpacity,
                y: pieY,
                x: pieShiftX,
                scale: pieScale,
                rotate: pieRotate,
              }}
            >
              {pizzaBase}
              <motion.div
                className="slice slice-choreo"
                style={{
                  x: sliceX,
                  y: sliceY,
                  rotate: sliceRotate,
                  scale: sliceScale,
                }}
              >
                {pizzaSlice}
              </motion.div>
            </motion.div>

            <motion.div
              className="stamp-choreo"
              style={{
                opacity: stampOpacity,
                scale: stampScale,
                rotate: stampRotate,
              }}
            >
              {stamp}
            </motion.div>

            <motion.div
              className="rays-choreo"
              style={{ opacity: raysOpacity, scale: raysScale }}
            >
              {rays}
            </motion.div>

            <motion.div
              className="herb-choreo"
              style={{ opacity: herbOpacity, y: herbY }}
            >
              {herb}
            </motion.div>
          </div>
        </div>

        <motion.div
          className="hero-progress-rail"
          style={{ scaleX: railScale }}
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
