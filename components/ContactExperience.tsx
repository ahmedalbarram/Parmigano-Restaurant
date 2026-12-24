"use client";

import { useState } from "react";
import { AnimatePresence, motion} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ContactForm } from "@/components/ContactForm";
import { VenueGallery } from "@/components/VenueGallery";
import { SocialHub } from "@/components/SocialHub";
import type { VenuePhoto } from "@/lib/parmejano-gallery";

type PublicLink = { key: string; url: string; status: string };

export function ContactExperience({
  locale,
  address,
  landmark,
  postalCode,
  lat,
  lng,
  phoneLocal,
  phoneHref,
  hoursLabel,
  hoursConflictNote,
  mapsUrl,
  talabatUrl,
  heylinkUrl,
  publicLinks,
  photos,
}: {
  locale: "ar" | "en";
  address: string;
  landmark: string;
  postalCode: string;
  lat: number;
  lng: number;
  phoneLocal: string;
  phoneHref: string;
  hoursLabel: string;
  hoursConflictNote: string;
  mapsUrl: string;
  talabatUrl: string;
  heylinkUrl: string;
  publicLinks: PublicLink[];
  photos?: VenuePhoto[];
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;
  const [copied, setCopied] = useState<"address" | "coords" | "phone" | null>(null);
  const [openFaq, setOpenFaq] = useState<number>(0);

  async function copyText(text: string, which: "address" | "coords" | "phone") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setTimeout(() => setCopied((prev) => (prev === which ? null : prev)), 2200);
    } catch {
      setCopied(null);
    }
  }

  const fadeUp = (delay = 0) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.16 },
          transition: { duration: 0.6, delay, ease },
        };

  const faqs = [
    {
      q: isAr ? "إزاي أطلب توصيل من بارميجانو؟" : "How can I order delivery from Parmejano?",
      a: isAr
        ? "التوصيل المنشور رسمياً يتم عبر منصة طلبات، أو يمكنك تصفّح المنيو هنا وتجربة السلة في الوضع التجريبي."
        : "Published delivery runs through Talabat. You can also explore the interactive demo cart directly on this site.",
    },
    {
      q: isAr ? "أقرب علامة مميزة للفرع إيه؟" : "What is the nearest landmark?",
      a: isAr
        ? `المطعم في كفر عبده بالإسكندرية: ${landmark} (الرمز البريدي ${postalCode}).`
        : `Located in Kafr Abdo, Alexandria: ${landmark} (postal code ${postalCode}).`,
    },
    {
      q: isAr ? "ليه مكتوب إن مواعيد العمل قيد التأكيد؟" : "Why are opening hours marked as conflicting?",
      a: hoursConflictNote,
    },
    {
      q: isAr ? "هل نموذج التواصل بيبعت رسالة فعلية؟" : "Does the contact form send a real message?",
      a: isAr
        ? "لا — الموقع حالياً نموذج غير رسمي في وضع العرض التجريبي، فالنموذج يتحقق من البيانات محلياً فقط. للتواصل المباشر اتصل على 01016256336."
        : "No — this is an unofficial demo concept, so submissions are validated locally only. For direct contact, call 01016256336.",
    },
  ];

  return (
    <main id="main" className="pj-page">
      {/* 1. Basil Hero */}
      <section className="pj-hero pj-hero--basil">
        <div className="pj-hero-grain" aria-hidden="true" />
        <div className="wrap pj-hero-grid">
          <motion.div
            className="pj-hero-copy"
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.62, ease }}
          >
            <span className="pj-eyebrow-pill">
              <span className="pj-dot" aria-hidden="true" />
              {isAr ? "تواصل ومكاننا · كفر عبده" : "Contact & location · Kafr Abdo"}
            </span>
            <h1 className="pj-hero-title">
              {isAr ? "تعالى زورنا في " : "Visit us in "}
              <span className="pj-hero-accent">
                {isAr ? "كفر عبده" : "Kafr Abdo"}
              </span>
            </h1>
            <p className="pj-hero-lead">
              {address} — {landmark}
            </p>
            <div className="pj-hero-actions">
              <a href={phoneHref} className="pj-btn-butter" dir="ltr">
                📞 {phoneLocal}
              </a>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="pj-btn-glass">
                {isAr ? "الاتجاهات على الخريطة ↗" : "Google Maps ↗"}
              </a>
              <button
                type="button"
                className="pj-btn-glass"
                onClick={() => copyText(address, "address")}
              >
                {copied === "address"
                  ? isAr
                    ? "✓ تم نسخ العنوان"
                    : "✓ Address copied"
                  : isAr
                    ? "انسخ العنوان"
                    : "Copy address"}
              </button>
            </div>
          </motion.div>

          <motion.div
            className="pj-hero-media"
            initial={reduced ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.72, delay: 0.1, ease }}
          >
            <div className="pj-arch-frame">
              <img
                src="/media/parmejano/photos/photo-08.jpg"
                alt={isAr ? "داخل مطعم بارميجانو كفر عبده" : "Inside Parmejano Kafr Abdo"}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Bento Contact & Map Grid */}
      <section className="pj-section">
        <div className="wrap pj-bento">
          {/* Address + Stylized Map Card */}
          <motion.article className="pj-card pj-card--span-7" {...fadeUp(0)}>
            <div className="pj-card-icon" aria-hidden="true">
              📍
            </div>
            <h3>{isAr ? "الموقع والعنوان الكامل" : "Location & full address"}</h3>
            <p>{address}</p>
            <p style={{ opacity: 0.74, fontSize: "0.92rem" }}>{landmark}</p>

            <div className="pj-map-box" aria-hidden="true">
              <div className="pj-map-grid" />
              <div className="pj-map-road" />
              <div className="pj-map-road pj-map-road--2" />
              <div className="pj-map-pin">
                <div className="pj-pin-dot">🍕</div>
                <strong>{isAr ? "بارميجانو · كفر عبده" : "Parmejano · Kafr Abdo"}</strong>
                <span dir="ltr" style={{ fontSize: "0.82rem", opacity: 0.85 }}>
                  {lat}, {lng}
                </span>
              </div>
            </div>

            <div className="pj-chip-row">
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="pj-chip-btn">
                {isAr ? "افتح في خرائط جوجل ↗" : "Open Google Maps ↗"}
              </a>
              <button
                type="button"
                className="pj-chip-btn"
                onClick={() => copyText(`${lat}, ${lng}`, "coords")}
              >
                {copied === "coords"
                  ? isAr
                    ? "✓ تم نسخ الإحداثيات"
                    : "✓ Coordinates copied"
                  : isAr
                    ? "انسخ الإحداثيات"
                    : "Copy coordinates"}
              </button>
            </div>
          </motion.article>

          {/* Direct Call Card */}
          <motion.article className="pj-card pj-card--span-5 pj-card--tomato" {...fadeUp(0.08)}>
            <div className="pj-card-icon" aria-hidden="true">
              ☎️
            </div>
            <h3>{isAr ? "الاتصال المباشر" : "Direct phone"}</h3>
            <a
              href={phoneHref}
              dir="ltr"
              style={{
                fontSize: "clamp(1.7rem, 3vw, 2.3rem)",
                fontWeight: 900,
                color: "#ffd06b",
                textDecoration: "none",
              }}
            >
              {phoneLocal}
            </a>
            <p>
              {isAr
                ? "يمكنك الاتصال مباشرة أو مراسلتنا فوراً عبر واتساب لأي استفسار."
                : "Call us directly or message us instantly on WhatsApp for any inquiry."}
            </p>
            <div className="pj-hero-actions">
              <a href={phoneHref} className="pj-btn-butter">
                {isAr ? "اتصل الآن" : "Call now"}
              </a>
              <button
                type="button"
                className="pj-btn-glass"
                onClick={() => copyText(phoneLocal, "phone")}
              >
                {copied === "phone"
                  ? isAr
                    ? "✓ اتنسخ"
                    : "✓ Copied"
                  : isAr
                    ? "انسخ الرقم"
                    : "Copy number"}
              </button>
            </div>
          </motion.article>

          {/* Opening Hours Card */}
          <motion.article className="pj-card pj-card--span-6" {...fadeUp(0.1)}>
            <div className="pj-card-icon" aria-hidden="true">
              🕒
            </div>
            <h3>{isAr ? "مواعيد العمل" : "Opening hours"}</h3>
            <p style={{ fontSize: "1.18rem", fontWeight: 800 }}>{hoursLabel}</p>
            <div className="pj-conflict-note">{hoursConflictNote}</div>
          </motion.article>

          {/* Official Channels Card */}
          <motion.article className="pj-card pj-card--span-6 pj-card--ink" {...fadeUp(0.14)}>
            <div className="pj-card-icon" aria-hidden="true">
              🌐
            </div>
            <h3>{isAr ? "روابط خارجية موثّقة" : "Verified external links"}</h3>
            <p>
              {isAr
                ? "يمكنك الطلب عبر طلبات أو زيارة صفحة HeyLink الرسمية أو خرائط جوجل."
                : "Order via Talabat or visit the published HeyLink and Google Maps pages."}
            </p>
            <div className="pj-hero-actions">
              <a href={talabatUrl} target="_blank" rel="noopener noreferrer" className="pj-btn-butter">
                {isAr ? "طلبات ↗" : "Talabat ↗"}
              </a>
              <a href={heylinkUrl} target="_blank" rel="noopener noreferrer" className="pj-btn-glass">
                HeyLink ↗
              </a>
              {publicLinks
                .filter((l) => l.key !== "talabat" && l.key !== "heylink")
                .map((link) => (
                  <a
                    key={link.key}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pj-btn-glass"
                  >
                    {link.key} ↗
                  </a>
                ))}
            </div>
          </motion.article>
        </div>
      </section>

      {/* 3. Social Media Channels */}
      <SocialHub locale={locale} compact />

      {/* 4. Inquiry Form + FAQ Accordion */}
      <section className="pj-section pj-section--alt">
        <div className="wrap pj-res-layout">
          <motion.div className="pj-res-card" {...fadeUp(0)}>
            <div>
              <p className="pj-sec-eyebrow">{isAr ? "نموذج استفسار" : "Inquiry form"}</p>
              <h2 className="pj-sec-title" style={{ fontSize: "clamp(1.45rem, 2.6vw, 2rem)" }}>
                {isAr ? "ابعت لنا رسالتك (تجريبي)" : "Send a message (demo)"}
              </h2>
            </div>
            <ContactForm locale={locale} />
          </motion.div>

          <motion.div style={{ display: "grid", gap: "1rem" }} {...fadeUp(0.1)}>
            <div>
              <p className="pj-sec-eyebrow">{isAr ? "أسئلة سريعة" : "Quick FAQ"}</p>
              <h2 className="pj-sec-title" style={{ fontSize: "clamp(1.45rem, 2.6vw, 2rem)" }}>
                {isAr ? "إجابات سريعة قبل ما تيجي" : "Good to know before visiting"}
              </h2>
            </div>
            <div className="pj-faq-list">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="pj-faq-item">
                    <button
                      type="button"
                      className="pj-faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.p
                          className="pj-faq-body"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease }}
                        >
                          {item.a}
                        </motion.p>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>
      {/* 4. Venue Gallery Preview */}
      <section className="pj-section">
        <div className="wrap">
          <div className="pj-sec-head">
            <div>
              <p className="pj-sec-eyebrow">
                {isAr ? "معرض المكان" : "Venue gallery"}
              </p>
              <h2 className="pj-sec-title">
                {isAr ? "صور فرع كفر عبده" : "Kafr Abdo branch views"}
              </h2>
            </div>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="pj-chip-btn">
              {isAr ? "كل صور المكان على الخريطة ↗" : "View all on Google Maps ↗"}
            </a>
          </div>
          <VenueGallery locale={locale} mapsUrl={mapsUrl} photos={photos} compact offset={8} limit={6} />
        </div>
      </section>
    </main>
  );
}
