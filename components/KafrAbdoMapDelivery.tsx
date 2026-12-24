"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const ROUTE_PATH =
  "M 76 250 C 125 250, 145 182, 210 176 C 280 170, 290 118, 365 112 C 425 108, 455 78, 520 76";

export function KafrAbdoMapDelivery({ locale }: { locale: "ar" | "en" }) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [scooter, setScooter] = useState({ x: 76, y: 250, angle: 0, pct: 0 });

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start 88%", "end 38%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 22,
    mass: 0.35,
  });

  const drawLength = useTransform(smooth, [0, 1], [0.02, 1]);

  useEffect(() => {
    const sync = (v: number) => {
      const path = pathRef.current;
      if (!path) return;
      const total = path.getTotalLength();
      const dist = Math.max(0, Math.min(total, v * total));
      const pt = path.getPointAtLength(dist);
      const ahead = path.getPointAtLength(Math.min(total, dist + 6));
      const angle = (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI;
      setScooter({ x: pt.x, y: pt.y, angle, pct: Math.round(v * 100) });
    };

    if (reduced) {
      sync(0.72);
      return;
    }

    const unsub = smooth.on("change", sync);
    sync(smooth.get());
    return () => unsub();
  }, [smooth, reduced]);

  return (
    <div ref={wrapRef} className="kamap-wrap">
      <div className="kamap-head">
        <span className="kamap-badge">
          <i aria-hidden="true" />
          {isAr ? "توصيل كفر عبده · مسار حيّ" : "Kafr Abdo · Live Route"}
        </span>
        <span className="kamap-eta" dir="ltr">
          {scooter.pct >= 96
            ? isAr
              ? "وصلت سخنة! 🔥"
              : "Delivered hot! 🔥"
            : `${Math.max(5, Math.round(28 - scooter.pct * 0.23))} min`}
        </span>
      </div>

      <svg
        viewBox="0 0 600 320"
        className="kamap-svg"
        role="img"
        aria-label={
          isAr
            ? "خريطة متحركة لمسار توصيل بارميجانو من كفر عبده إلى باب بيتك"
            : "Animated SVG delivery map showing Parmejano scooter riding from Kafr Abdo to your door"
        }
      >
        {/* Map surface */}
        <rect x="0" y="0" width="600" height="320" rx="22" className="kamap-bg" />

        {/* Subtle city blocks */}
        <g className="kamap-streets">
          <path d="M0 95 L600 65" />
          <path d="M0 185 L600 165" />
          <path d="M0 265 L600 245" />
          <path d="M120 0 L150 320" />
          <path d="M275 0 L260 320" />
          <path d="M430 0 L410 320" />
        </g>

        {/* Faint district blocks */}
        <g className="kamap-blocks">
          <rect x="34" y="28" width="70" height="44" rx="10" />
          <rect x="168" y="22" width="84" height="52" rx="10" />
          <rect x="304" y="138" width="82" height="40" rx="10" />
          <rect x="458" y="190" width="96" height="48" rx="10" />
          <rect x="168" y="210" width="76" height="36" rx="10" />
        </g>

        {/* Subtle base dashed route */}
        <path
          d={ROUTE_PATH}
          className="kamap-route-bg"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="10 10"
        />

        {/* Scroll-drawn glowing tomato route */}
        <motion.path
          ref={pathRef}
          d={ROUTE_PATH}
          className="kamap-route-fg"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          pathLength={reduced ? 0.72 : undefined}
          style={reduced ? undefined : { pathLength: drawLength }}
        />

        {/* Start Pin: Parmejano Branch */}
        <g transform="translate(76,250)">
          <circle r="18" className="kamap-pin-pulse" />
          <circle r="12" fill="#a82717" stroke="#fff4df" strokeWidth="3" />
          <text y="4" textAnchor="middle" fill="#ffd06b" fontSize="11" fontWeight="900">
            P
          </text>
          <text y="34" textAnchor="middle" className="kamap-pin-label">
            {isAr ? "بارميجانو" : "Parmejano"}
          </text>
        </g>

        {/* End Pin: Customer Door */}
        <g transform="translate(520,76)">
          <circle r="18" className="kamap-pin-pulse is-dest" />
          <circle r="12" fill="#24533a" stroke="#fff4df" strokeWidth="3" />
          <text y="4" textAnchor="middle" fill="#ffd06b" fontSize="11" fontWeight="900">
            ✓
          </text>
          <text y="-22" textAnchor="middle" className="kamap-pin-label">
            {isAr ? "باب بيتك" : "Your door"}
          </text>
        </g>

        {/* Animated Parmejano Scooter */}
        <g
          transform={`translate(${scooter.x}, ${scooter.y}) rotate(${Math.max(-35, Math.min(35, scooter.angle * 0.45))})`}
          className="kamap-scooter"
        >
          <ellipse cx="0" cy="11" rx="18" ry="5" fill="rgba(0,0,0,0.28)" />
          {/* Hot Pizza Thermal Box */}
          <rect x="-22" y="-17" width="16" height="14" rx="4" fill="#a82717" stroke="#ffd06b" strokeWidth="1.8" />
          {/* Scooter Body */}
          <path d="M-8 6 Q0 -6 13 -4 L18 6 Z" fill="#ffd06b" stroke="#241a16" strokeWidth="1.6" />
          {/* Headlight Beam */}
          <path d="M18 -1 L36 -9 L36 7 Z" fill="rgba(255,208,107,0.34)" />
          {/* Wheels */}
          <circle cx="-10" cy="7" r="5" fill="#241a16" stroke="#fff4df" strokeWidth="1.5" />
          <circle cx="13" cy="7" r="5" fill="#241a16" stroke="#fff4df" strokeWidth="1.5" />
          {/* Rider Helmet */}
          <circle cx="-1" cy="-12" r="5.5" fill="#fff4df" stroke="#241a16" strokeWidth="1.5" />
        </g>
      </svg>

      <div className="kamap-foot">
        <span>{isAr ? "فرع كفر عبده" : "Kafr Abdo Branch"}</span>
        <div className="kamap-progress">
          <i style={{ width: `${scooter.pct}%` }} />
        </div>
        <b dir="ltr">{scooter.pct}%</b>
      </div>
    </div>
  );
}
