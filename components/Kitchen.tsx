"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  
  AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Arrow } from "./Graphics";

type Shot = { id: string; title: string; text: string; alt: string };

const STORY_PRODUCT_IMAGES: Record<string, string> = {
  dough: "/images/menu-bread-640.webp",
  sauce: "/images/menu-margherita-640.webp",
  toppings: "/images/menu-pesto-640.webp",
  fire: "/images/menu-diavola-640.webp",
  finish: "/images/menu-truffle-640.webp",
};

function ShotImage({
  shot,
  decorative = false,
}: {
  shot: Shot;
  decorative?: boolean;
}) {
  const src = STORY_PRODUCT_IMAGES[shot.id] ?? "/images/menu-margherita-640.webp";
  return (
    <img
      loading="lazy"
      width="640"
      height="512"
      src={src}
      alt={decorative ? "" : shot.alt}
      style={{ objectFit: "contain", padding: "1.5rem", width: "100%", height: "100%" }}
    />
  );
}

export function Kitchen({
  shots,
  title,
  menu,
  href,
}: {
  shots: Shot[];
  title: string;
  menu: string;
  href: string;
}) {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  const p = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  const headerOpacity = useTransform(p, [0, 0.08], [0, 1]);
  const headerY = useTransform(p, [0, 0.1], [24, 0]);
  const windowScale = useTransform(p, [0, 0.12], [0.92, 1]);
  const windowOpacity = useTransform(p, [0, 0.1], [0, 1]);
  const railScale = useTransform(p, [0.02, 0.98], [0, 1]);

  useMotionValueEvent(p, "change", (latest) => {
    const count = shots.length;
    // Map scroll progress cleanly across the 5 chapters
    const idx = Math.min(count - 1, Math.max(0, Math.floor(latest * count)));
    setActive((prev) => (prev === idx ? prev : idx));
  });

  if (reduced) {
    return (
      <section id="story" aria-labelledby="story-title" className="story-static">
        <div className="wrap">
          <div className="section-head">
            <h2 id="story-title">{title}</h2>
            <Link href={href} className="full">
              {menu}
              <Arrow />
            </Link>
          </div>
          <ol className="story-static-list">
            {shots.map((s, i) => (
              <li key={s.id} data-active="true">
                <ShotImage shot={s} />
                <div className="beat">
                  <span aria-hidden="true" dir="ltr">
                    0{i + 1}
                  </span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  const current = shots[active] ?? shots[0];

  return (
    <section
      ref={stageRef}
      id="story"
      aria-labelledby="story-title"
      className="story-stage"
    >
      <div className="story-sticky">
        <div className="wrap story-grid">
          <motion.div
            className="story-head"
            style={{ opacity: headerOpacity, y: headerY }}
          >
            <h2 id="story-title">{title}</h2>
            <Link href={href} className="full">
              {menu}
              <Arrow />
            </Link>
          </motion.div>

          <motion.div
            className="story-media-col"
            style={{ opacity: windowOpacity, scale: windowScale }}
          >
            <div className="story-arch-frame">
              <AnimatePresence mode="sync">
                <motion.div
                  key={current.id}
                  className="story-arch-slide"
                  initial={{ opacity: 0, scale: 1.08, y: 18 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -14 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ShotImage shot={current} />
                </motion.div>
              </AnimatePresence>
              <span className="story-arch-badge" aria-hidden="true" dir="ltr">
                0{active + 1} / 0{shots.length}
              </span>
            </div>
          </motion.div>

          <div className="story-copy-col">
            <div className="story-rail" aria-hidden="true">
              <motion.div
                className="story-rail-fill"
                style={{ scaleX: railScale }}
              />
            </div>

            <div className="story-step-dots" aria-hidden="true" dir="ltr">
              {shots.map((s, i) => (
                <span
                  key={s.id}
                  className="story-dot"
                  data-active={i === active}
                  data-done={i < active}
                >
                  0{i + 1}
                </span>
              ))}
            </div>

            <div className="story-deck">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  className="beat story-beat-card"
                  initial={{ opacity: 0, y: 34, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -28, filter: "blur(6px)" }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span aria-hidden="true" dir="ltr">
                    0{active + 1}
                  </span>
                  <div>
                    <h3>{current.title}</h3>
                    <p>{current.text}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
