"use client";

import { motion, useReducedMotion } from "motion/react";
import { PARMEJANO_SOCIALS, type SocialChannel, type SocialKey } from "@/lib/social";

function SocialIcon({ kind }: { kind: SocialKey }) {
  if (kind === "facebook") {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2z" />
      </svg>
    );
  }
  if (kind === "instagram") {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (kind === "tiktok") {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
        <path d="M19.6 6.7a4.9 4.9 0 0 1-3.9-4.6V2h-3.4v13.2a2.9 2.9 0 1 1-2-2.7V9.1a6.3 6.3 0 1 0 5.4 6.2V8.7a8.2 8.2 0 0 0 4.8 1.5V6.8c-.3 0-.6 0-.9-.1z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <path d="M12 2a9.9 9.9 0 0 0-8.6 14.8L2 22l5.3-1.4A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.2.1-.2 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1.1 2.7 11.4 11.4 0 0 0 4.4 3.9 5 5 0 0 0 3 .7 2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c-.1-.1-.3-.2-.5-.3z" />
    </svg>
  );
}

export function SocialFooterIcons({ locale }: { locale: "ar" | "en" }) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();

  return (
    <div
      className="soc-footer-row"
      aria-label={isAr ? "تابع بارميجانو على السوشيال ميديا" : "Follow Parmejano on social media"}
    >
      {PARMEJANO_SOCIALS.map((item) => (
        <motion.a
          key={item.key}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="soc-footer-btn"
          data-platform={item.key}
          aria-label={isAr ? item.nameAr : item.nameEn}
          title={isAr ? item.nameAr : item.nameEn}
          whileHover={reduced ? undefined : { y: -4, scale: 1.1, rotate: -4 }}
          whileTap={reduced ? undefined : { scale: 0.94 }}
          transition={{ type: "spring", stiffness: 380, damping: 18 }}
        >
          <SocialIcon kind={item.key} />
        </motion.a>
      ))}
    </div>
  );
}

export function SocialHub({
  locale,
  compact = false,
  channels = PARMEJANO_SOCIALS,
}: {
  locale: "ar" | "en";
  compact?: boolean;
  channels?: SocialChannel[];
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <section
      className={`soc-section ${compact ? "soc-section--compact" : ""}`}
      aria-labelledby="soc-heading"
    >
      <div className="soc-glow" aria-hidden="true" />
      <div className="wrap soc-inner">
        <motion.div
          className="soc-head"
          initial={reduced ? false : { opacity: 0, y: 22 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease }}
        >
          <span className="soc-eyebrow">
            <i aria-hidden="true" />
            {isAr ? "خليك قريب من الفرن · السوشيال ميديا" : "Stay close to the oven · Social"}
          </span>
          <h2 id="soc-heading">
            {isAr ? (
              <>
                تابع <span className="soc-accent">بارميجانو</span> على كل المنصات
              </>
            ) : (
              <>
                Follow <span className="soc-accent">Parmejano</span> everywhere
              </>
            )}
          </h2>
          <p className="soc-lead">
            {isAr
              ? "ريلز يومية، كواليس العجينة، عروض حصرية، وتواصل مباشر على واتساب — اختار منصتك وادخل معانا في الأجواء."
              : "Daily oven reels, dough stories, fresh drops, and direct WhatsApp chat — pick your platform and join the vibe."}
          </p>
        </motion.div>

        <div className="soc-grid">
          {channels.map((item, idx) => (
            <motion.a
              key={item.key}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="soc-card"
              data-platform={item.key}
              initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.48, delay: idx * 0.08, ease }}
              whileHover={reduced ? undefined : { y: -8, scale: 1.02 }}
              whileTap={reduced ? undefined : { scale: 0.98 }}
            >
              <span className="soc-card-sheen" aria-hidden="true" />
              <div className="soc-card-top">
                <span className="soc-icon-badge">
                  <SocialIcon kind={item.key} />
                </span>
                <span className="soc-handle" dir="ltr">
                  {item.handle}
                </span>
              </div>
              <div className="soc-card-body">
                <h3>{isAr ? item.nameAr : item.nameEn}</h3>
                <p>{isAr ? item.descAr : item.descEn}</p>
              </div>
              <div className="soc-card-cta">
                <span>{isAr ? item.ctaAr : item.ctaEn}</span>
                <span className="soc-arrow" aria-hidden="true">
                  ↗
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
