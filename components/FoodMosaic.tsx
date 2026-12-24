"use client";
import Link from "next/link";
import { motion} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type MosaicTile = {
  id: string;
  src: string;
  label: string;
  alt: string;
  href: string;
  featured?: boolean;
};

export function FoodMosaic({
  tiles,
  eyebrow,
  title,
}: {
  tiles: MosaicTile[];
  eyebrow: string;
  title: string;
}) {
  const reduced = useReducedMotion();
  return (
    <section className="mosaic-section" aria-label={title}>
      <div className="wrap mosaic-head">
        <span className="mosaic-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      <div className="mosaic-grid">
        {tiles.map((tile, i) => (
          <motion.div
            key={tile.id}
            className="mosaic-cell"
            data-featured={tile.featured ? "true" : undefined}
            initial={reduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{
              duration: 0.5,
              delay: Math.min((i % 5) * 0.06, 0.24),
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Link href={tile.href} scroll={false} className="mosaic-link">
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized optimized WebP */}
              <img
                src={tile.src}
                width="640"
                height="512"
                loading="lazy"
                alt={tile.alt}
              />
              <span className="mosaic-chip">
                {tile.label}
                <span aria-hidden="true">↗</span>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
