"use client";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ParmejanoLogo } from "./ParmejanoLogo";
import type ar from "@/messages/ar.json";

type Labels = typeof ar.interactive.unbox;

export function BoxUnbox({ labels }: { labels: Labels }) {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLElement>(null);
  const [activeSpot, setActiveSpot] = useState<number | null>(null);
  const [dragTilt, setDragTilt] = useState({ rx: 0, ry: 0 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; rx: number; ry: number }>({
    active: false,
    x: 0,
    y: 0,
    rx: 0,
    ry: 0,
  });

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  const p = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.34,
  });

  // Phase 1: closed box → Phase 2: lid hinges open → Phase 3: hot pizza lifts OUT of box
  const lidRotate = useTransform(p, [0.06, 0.48], [0, -118]);
  const pizzaY = useTransform(p, [0.36, 0.84], ["0%", "-52%"]);
  const pizzaScale = useTransform(p, [0.36, 0.84], [0.88, 1.14]);
  const pizzaRotate = useTransform(p, [0.36, 0.84], [0, -10]);
  const pizzaShadowOpacity = useTransform(p, [0.36, 0.8], [0.25, 0.85]);

  const steamOpacity = useTransform(p, [0.32, 0.72, 1], [0, 0.95, 0.65]);
  const steamY = useTransform(p, [0.32, 1], [10, -44]);
  const glowOpacity = useTransform(p, [0.18, 0.62], [0, 1]);

  const card1Opacity = useTransform(p, [0.18, 0.38], [0.22, 1]);
  const card1Y = useTransform(p, [0.18, 0.38], [26, 0]);
  const card2Opacity = useTransform(p, [0.42, 0.64], [0.22, 1]);
  const card2Y = useTransform(p, [0.42, 0.64], [26, 0]);
  const card3Opacity = useTransform(p, [0.66, 0.88], [0.22, 1]);
  const card3Y = useTransform(p, [0.66, 0.88], [26, 0]);

  const cueOpacity = useTransform(p, [0, 0.14], [1, 0]);
  const railScale = useTransform(p, [0, 1], [0, 1]);

  const hotspots = [
    { id: 1, title: labels.badge1Title, text: labels.badge1Text, top: "18%", start: "18%" },
    { id: 2, title: labels.badge2Title, text: labels.badge2Text, top: "50%", start: "84%" },
    { id: 3, title: labels.badge3Title, text: labels.badge3Text, top: "82%", start: "18%" },
  ];

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest(".unbox-spot")) return;
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      rx: dragTilt.rx,
      ry: dragTilt.ry,
    };
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active || reduced) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setDragTilt({
      ry: Math.max(-28, Math.min(28, dragRef.current.ry + dx * 0.18)),
      rx: Math.max(-14, Math.min(18, dragRef.current.rx - dy * 0.12)),
    });
  }
  function onPointerUp() {
    dragRef.current.active = false;
  }

  return (
    <section
      ref={stageRef}
      className="unbox-scroll-stage"
      aria-labelledby="unbox-title"
    >
      <div className="unbox-sticky">
        <div className="wrap unbox-grid">
          <div className="unbox-copy">
            <span className="ix-eyebrow">{labels.eyebrow}</span>
            <h2 id="unbox-title">{labels.title}</h2>
            <p className="ix-sub">{labels.subtitle}</p>

            <div className="unbox-rail" aria-hidden="true">
              <motion.div
                className="unbox-rail-fill"
                style={reduced ? { scaleX: 1 } : { scaleX: railScale }}
              />
            </div>

            <ul className="unbox-features">
              <motion.li style={reduced ? undefined : { opacity: card1Opacity, y: card1Y }}>
                <span className="unbox-num" dir="ltr" aria-hidden="true">01</span>
                <div>
                  <strong>{labels.badge1Title}</strong>
                  <p>{labels.badge1Text}</p>
                </div>
              </motion.li>
              <motion.li style={reduced ? undefined : { opacity: card2Opacity, y: card2Y }}>
                <span className="unbox-num" dir="ltr" aria-hidden="true">02</span>
                <div>
                  <strong>{labels.badge2Title}</strong>
                  <p>{labels.badge2Text}</p>
                </div>
              </motion.li>
              <motion.li style={reduced ? undefined : { opacity: card3Opacity, y: card3Y }}>
                <span className="unbox-num" dir="ltr" aria-hidden="true">03</span>
                <div>
                  <strong>{labels.badge3Title}</strong>
                  <p>{labels.badge3Text}</p>
                </div>
              </motion.li>
            </ul>
          </div>

          <div
            className="unbox-stage unbox-stage--interactive"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
          >
            <motion.span
              className="unbox-scroll-cue"
              style={reduced ? { opacity: 0 } : { opacity: cueOpacity }}
            >
              ↓ {labels.scrollCue}
            </motion.span>

            <motion.div
              className="box-3d"
              animate={reduced ? undefined : { rotateX: dragTilt.rx, rotateY: dragTilt.ry }}
              transition={{ type: "spring", stiffness: 180, damping: 20 }}
            >
              {/* Warm thermal glow radiating from the open box */}
              <motion.div
                className="box-heat-glow"
                style={reduced ? { opacity: 0.6 } : { opacity: glowOpacity }}
              />

              {/* Base cardboard tray */}
              <div className="box-base">
                <div className="box-interior">
                  <motion.div
                    className="box-pizza-shadow"
                    style={reduced ? { opacity: 0.5 } : { opacity: pizzaShadowOpacity }}
                  />
                </div>
              </div>

              {/* Hot Pizza lifting UP out of the box */}
              <motion.div
                className="box-pizza-lift"
                style={
                  reduced
                    ? { transform: "translateY(-36%) scale(1.06)" }
                    : { y: pizzaY, scale: pizzaScale, rotate: pizzaRotate }
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- transparent pizza cutout */}
                <img
                  src="/images/menu-margherita-640.webp"
                  width="400"
                  height="320"
                  loading="lazy"
                  alt=""
                />
                <motion.div
                  className="box-steam"
                  style={reduced ? { opacity: 0.65 } : { opacity: steamOpacity, y: steamY }}
                >
                  <span />
                  <span />
                  <span />
                </motion.div>
              </motion.div>

              {/* Hinged 3D Cardboard Lid */}
              <motion.div
                className="box-lid"
                style={reduced ? { transform: "rotateX(-114deg)" } : { rotateX: lidRotate }}
              >
                <div className="box-lid-face box-lid-front">
                  <ParmejanoLogo showTagline className="pmj-logo-box" />
                  <span className="box-lid-stamp">{labels.stamp}</span>
                </div>
                <div className="box-lid-face box-lid-back" />
              </motion.div>

              {/* Interactive Thermal Hotspots */}
              {hotspots.map((spot) => {
                const open = activeSpot === spot.id;
                return (
                  <div
                    key={spot.id}
                    className="unbox-spot-wrap"
                    style={{ top: spot.top, insetInlineStart: spot.start }}
                  >
                    <button
                      type="button"
                      className={`unbox-spot ${open ? "is-open" : ""}`}
                      aria-label={spot.title}
                      aria-expanded={open}
                      onClick={() => setActiveSpot(open ? null : spot.id)}
                    >
                      <span dir="ltr">0{spot.id}</span>
                    </button>
                    <AnimatePresence>
                      {open ? (
                        <motion.div
                          className="unbox-popover"
                          initial={{ opacity: 0, y: 8, scale: 0.94 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                        >
                          <strong>{spot.title}</strong>
                          <p>{spot.text}</p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
