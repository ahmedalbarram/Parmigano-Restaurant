"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ParmejanoLogo } from "./ParmejanoLogo";

export function LoyaltyCard3D({
  locale,
  memberName,
  ordersCount,
}: {
  locale: "ar" | "en";
  memberName: string;
  ordersCount: number;
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [flipped, setFlipped] = useState(false);

  const stampsGoal = 5;
  const filledStamps = ordersCount % stampsGoal;
  const freeRewards = Math.floor(ordersCount / stampsGoal);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / Math.max(1, r.width);
    const py = (e.clientY - r.top) / Math.max(1, r.height);
    setTilt({
      rx: (0.5 - py) * 18,
      ry: (px - 0.5) * 20,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  }

  function onLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  }

  return (
    <section className="lc3d-section" aria-label={isAr ? "بطاقة ولاء بارميجانو" : "Parmejano Loyalty Card"}>
      <div className="lc3d-scene">
        <div
          ref={cardRef}
          className="lc3d-card-shell"
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          onClick={() => setFlipped((f) => !f)}
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
        >
          <motion.div
            className="lc3d-card"
            animate={{
              rotateX: tilt.rx,
              rotateY: (flipped ? 180 : 0) + tilt.ry,
            }}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
            style={
              {
                "--gx": `${tilt.gx}%`,
                "--gy": `${tilt.gy}%`,
              } as React.CSSProperties
            }
          >
            {/* Front Face */}
            <div className="lc3d-face lc3d-front">
              <div className="lc3d-foil" aria-hidden="true" />
              <div className="lc3d-top">
                <ParmejanoLogo compact />
                <span className="lc3d-tier">
                  {freeRewards > 0 ? "★ VIP GOLD" : "MEMBER"}
                </span>
              </div>

              <div className="lc3d-stamps" aria-label={`${filledStamps} / ${stampsGoal}`}>
                {Array.from({ length: stampsGoal }, (_, i) => (
                  <span
                    key={i}
                    className={`lc3d-stamp ${i < filledStamps ? "is-filled" : ""}`}
                    aria-hidden="true"
                  >
                    {i < filledStamps ? "🔥" : "○"}
                  </span>
                ))}
              </div>

              <div className="lc3d-bottom">
                <div>
                  <span className="lc3d-label">
                    {isAr ? "عضو بارميجانو" : "PARMEJANO MEMBER"}
                  </span>
                  <strong className="lc3d-name">{memberName}</strong>
                </div>
                <div className="lc3d-count" dir="ltr">
                  <strong>{ordersCount}</strong>
                  <span>{isAr ? "طلب" : "orders"}</span>
                </div>
              </div>
            </div>

            {/* Back Face */}
            <div className="lc3d-face lc3d-back">
              <div className="lc3d-foil" aria-hidden="true" />
              <div className="lc3d-stripe" aria-hidden="true" />
              <div className="lc3d-back-body">
                <strong>
                  {isAr ? "مزايا كارت الفرن" : "Oven Club Perks"}
                </strong>
                <p>
                  {isAr
                    ? `كل 5 طلبات تمنحك سلايس أو مشروب هدية! رصيدك الحالي: ${filledStamps} من ${stampsGoal} أختام.`
                    : `Every 5 orders earn a free slice or drink! Current progress: ${filledStamps} of ${stampsGoal} stamps.`}
                </p>
                {freeRewards > 0 ? (
                  <span className="lc3d-reward">
                    {isAr
                      ? `🎁 عندك ${freeRewards} مكافأة جاهزة!`
                      : `🎁 ${freeRewards} reward${freeRewards > 1 ? "s" : ""} unlocked!`}
                  </span>
                ) : (
                  <span className="lc3d-reward is-muted">
                    {isAr
                      ? `باقي ${stampsGoal - filledStamps} طلبات على المكافأة الجاية`
                      : `${stampsGoal - filledStamps} more order${stampsGoal - filledStamps > 1 ? "s" : ""} to next reward`}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </div>
        <p className="lc3d-hint">
          {isAr
            ? "حرّك الماوس فوق الكارت أو اضغط لقلبه 3D ✨"
            : "Tilt with your cursor or click to flip 3D ✨"}
        </p>
      </div>
    </section>
  );
}
