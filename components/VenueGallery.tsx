"use client";

import { useState } from "react";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import {
  PARMEJANO_PHOTOS,
  type VenueCategory,
  type VenuePhoto,
} from "@/lib/parmejano-gallery";

export function VenueGallery({
  locale,
  mapsUrl,
  photos = PARMEJANO_PHOTOS,
  compact = false,
  offset = 0,
  limit,
}: {
  locale: "ar" | "en";
  mapsUrl: string;
  photos?: VenuePhoto[];
  compact?: boolean;
  offset?: number;
  limit?: number;
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;
  const [filter, setFilter] = useState<VenueCategory>("all");
  const [lightbox, setLightbox] = useState<VenuePhoto | null>(null);

  const tabs: { id: VenueCategory; label: string }[] = [
    { id: "all", label: isAr ? `الكل (${photos.length})` : `All (${photos.length})` },
    { id: "featured", label: isAr ? "لقطات مميزة" : "Featured" },
    { id: "atmosphere", label: isAr ? "أجواء المكان" : "Atmosphere" },
    { id: "details", label: isAr ? "تفاصيل قريبة" : "Close-ups" },
  ];

  const base =
    filter === "all"
      ? photos
      : photos.filter((p) => p.category === filter);

  const visible = compact
    ? base.slice(offset, offset + (limit ?? 6))
    : limit
      ? base.slice(offset, offset + limit)
      : base;

  return (
    <div className="vg-wrap">
      {!compact ? (
        <div className="vg-head">
          <div className="vg-tabs" role="tablist" aria-label={isAr ? "تصنيف صور المكان" : "Venue photo categories"}>
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`vg-tab ${active ? "is-active" : ""}`}
                  onClick={() => setFilter(tab.id)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pj-chip-btn"
          >
            {isAr ? "خرائط جوجل ↗" : "Google Maps ↗"}
          </a>
        </div>
      ) : null}

      <div className={`vg-real-grid ${compact ? "is-compact" : ""}`}>
        <AnimatePresence mode="popLayout">
          {visible.map((photo, idx) => (
            <motion.button
              key={photo.id}
              type="button"
              layout={!reduced}
              className="vg-real-card"
              onClick={() => setLightbox(photo)}
              initial={reduced ? false : { opacity: 0, y: 20, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.94 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.42, delay: (idx % 6) * 0.03, ease }}
            >
              <img
                src={photo.src}
                alt={isAr ? photo.titleAr : photo.titleEn}
                loading="lazy"
              />
              <span className="vg-real-caption">
                {isAr ? photo.titleAr : photo.titleEn}
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightbox ? (
          <motion.div
            className="vg-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
          >
            <motion.div
              className="vg-lightbox-inner"
              initial={reduced ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.25, ease }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightbox.src}
                alt={isAr ? lightbox.titleAr : lightbox.titleEn}
              />
              <div className="vg-lightbox-bar">
                <span>{isAr ? lightbox.titleAr : lightbox.titleEn}</span>
                <button
                  type="button"
                  className="pm-modal-close"
                  onClick={() => setLightbox(null)}
                  aria-label={isAr ? "إغلاق" : "Close"}
                >
                  ✕
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
