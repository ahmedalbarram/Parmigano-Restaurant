"use client";

import Link from "next/link";
import { motion} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { VenueGallery } from "@/components/VenueGallery";
import type { VenuePhoto } from "@/lib/parmejano-gallery";

type ServiceItem = {
  id: string;
  labelAr: string;
  labelEn: string;
  verificationStatus: string;
};

type CategoryStat = {
  slug: string;
  nameAr: string;
  nameEn: string;
  count: number;
};

export function AboutExperience({
  locale,
  root,
  brandName,
  arabicName,
  tagline,
  intro,
  specialization,
  address,
  landmark,
  avgSpendLabel,
  mapsUrl,
  talabatUrl,
  heylinkUrl,
  totalProducts,
  services,
  keywords,
  categoryStats,
  statusLabel,
  lastReviewedDate,
  isDemo,
  photos,
}: {
  locale: "ar" | "en";
  root: string;
  brandName: string;
  arabicName: string;
  tagline: string;
  intro: string;
  specialization: string;
  address: string;
  landmark: string;
  avgSpendLabel: string;
  mapsUrl: string;
  talabatUrl: string;
  heylinkUrl: string;
  totalProducts: number;
  services: ServiceItem[];
  keywords: string[];
  categoryStats: CategoryStat[];
  statusLabel: string;
  lastReviewedDate: string;
  isDemo: boolean;
  photos?: VenuePhoto[];
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;

  const fadeUp = (delay = 0) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 26 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.16 },
          transition: { duration: 0.62, delay, ease },
        };

  const stats = [
    {
      value: isAr ? "نابوليتان" : "Neapolitan",
      label: isAr ? "التخصص الأساسي" : "Core specialization",
    },
    {
      value: `${totalProducts}+`,
      label: isAr ? "صنف مرجعي في القائمة" : "Reference menu items",
    },
    {
      value: avgSpendLabel,
      label: isAr ? "متوسط الإنفاق المرجعي للفرد" : "Reported spend / person",
    },
    {
      value: isAr ? "كفر عبده" : "Kafr Abdo",
      label: isAr ? "الإسكندرية · مصر" : "Alexandria · Egypt",
    },
  ];

  return (
    <main id="main" className="pj-page">
      {/* 1. Editorial Hero */}
      <section className="pj-hero pj-hero--tomato">
        <div className="pj-hero-grain" aria-hidden="true" />
        <div className="wrap pj-hero-grid">
          <motion.div
            className="pj-hero-copy"
            initial={reduced ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease }}
          >
            <span className="pj-eyebrow-pill">
              <span className="pj-dot" aria-hidden="true" />
              {isAr ? "عن المطعم · كفر عبده، الإسكندرية" : "About · Kafr Abdo, Alexandria"}
            </span>
            <h1 className="pj-hero-title">
              {isAr ? arabicName : brandName}{" "}
              <span className="pj-hero-accent">
                {isAr ? "· بيتزا نابوليتان" : "· Neapolitan"}
              </span>
            </h1>
            <p className="pj-hero-lead">{tagline}</p>
            <p className="pj-hero-lead">{intro}</p>
            <div className="pj-hero-actions">
              <Link href={`${root}/menu`} className="pj-btn-butter">
                {isAr ? "تصفّح المنيو" : "Explore the menu"}
              </Link>
              <Link href={`${root}/reservations`} className="pj-btn-glass">
                {isAr ? "طلب حجز تجريبي" : "Demo reservation"}
              </Link>
              <Link href={`${root}/contact`} className="pj-btn-glass">
                {isAr ? "تواصل ومكاننا" : "Contact & location"}
              </Link>
            </div>
          </motion.div>

          <motion.div
            className="pj-hero-media"
            initial={reduced ? false : { opacity: 0, scale: 0.94, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.78, delay: 0.12, ease }}
          >
            <div className="pj-arch-frame">
              <img
                src="/media/parmejano/photos/photo-01.jpg"
                alt={isAr ? "بارميجانو كفر عبده" : "Parmejano Kafr Abdo"}
              />
            </div>
            <div className="pj-stamp" aria-hidden="true">
              {isAr ? (
                <>
                  كفر عبده
                  <br />
                  الإسكندرية
                </>
              ) : (
                <>
                  KAFR ABDO
                  <br />
                  ALEXANDRIA
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Floating Stats Strip */}
      <div className="wrap pj-stats-wrap">
        <div className="pj-stats">
          {stats.map((stat, i) => (
            <motion.div key={stat.label} className="pj-stat-card" {...fadeUp(i * 0.06)}>
              <strong className="pj-stat-value" dir={i === 2 ? "ltr" : undefined}>
                {stat.value}
              </strong>
              <span className="pj-stat-label">{stat.label}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* 3. Bento Identity Cards */}
      <section className="pj-section">
        <div className="wrap">
          <div className="pj-sec-head">
            <div>
              <p className="pj-sec-eyebrow">
                {isAr ? "هوية بارميجانو" : "Parmejano identity"}
              </p>
              <h2 className="pj-sec-title">
                {isAr ? "كل التفاصيل الموثّقة في نظرة واحدة" : "Verified essentials at a glance"}
              </h2>
            </div>
          </div>

          <div className="pj-bento">
            <motion.article className="pj-card pj-card--span-7 pj-card--basil" {...fadeUp(0)}>
              <div className="pj-card-icon" aria-hidden="true">
                🍕
              </div>
              <h3>{isAr ? "التخصص والمذاق الإيطالي" : "Italian Neapolitan specialization"}</h3>
              <p>
                {isAr
                  ? `${specialization} — نجمع بين البيتزا الكلاسيكية والإضافات المتنوعة، والمقبلات، والبيتزا الحلوة، والمشروبات المنعشة.`
                  : `${specialization} — bringing together classic Italian pizzas, savory creations, appetizers, sweet pizzas, and refreshing beverages.`}
              </p>
              <div className="pj-hero-actions">
                <Link href={`${root}/build`} className="pj-btn-butter">
                  {isAr ? "جرّب صمّم بيتزتك" : "Try Build Your Pizza"}
                </Link>
              </div>
            </motion.article>

            <motion.article className="pj-card pj-card--span-5" {...fadeUp(0.08)}>
              <div className="pj-card-icon" aria-hidden="true">
                📍
              </div>
              <h3>{isAr ? "العنوان في كفر عبده" : "Kafr Abdo address"}</h3>
              <p>{address}</p>
              <p style={{ opacity: 0.72, fontSize: "0.9rem" }}>{landmark}</p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="parmejano-link"
              >
                {isAr ? "افتح الموقع على خرائط جوجل ↗" : "Open in Google Maps ↗"}
              </a>
            </motion.article>

            <motion.article className="pj-card pj-card--span-4" {...fadeUp(0.1)}>
              <div className="pj-card-icon" aria-hidden="true">
                💳
              </div>
              <h3>{isAr ? "متوسط الإنفاق المرجعي" : "Reported spend"}</h3>
              <p dir="ltr" style={{ fontSize: "1.45rem", fontWeight: 900 }}>
                {avgSpendLabel}
              </p>
              <p style={{ opacity: 0.72, fontSize: "0.88rem" }}>
                {isAr
                  ? "نطاق مرجعي منشور للفرد الواحد (قيد تأكيد المالك)."
                  : "Published reference range per person (pending owner confirmation)."}
              </p>
            </motion.article>

            <motion.article className="pj-card pj-card--span-8 pj-card--ink" {...fadeUp(0.14)}>
              <div className="pj-card-icon" aria-hidden="true">
                🔗
              </div>
              <h3>{isAr ? "القنوات الرسمية المنشورة" : "Published official channels"}</h3>
              <p>
                {isAr
                  ? "الوصول السريع لمنصات الطلب والموقع المعتمدة حالياً، بدون إضافة أي حسابات غير موثّقة."
                  : "Quick access to verified ordering and location platforms — unverified social handles stay hidden."}
              </p>
              <div className="pj-hero-actions">
                <a href={talabatUrl} target="_blank" rel="noopener noreferrer" className="pj-btn-butter">
                  {isAr ? "اطلب عبر طلبات ↗" : "Order on Talabat ↗"}
                </a>
                <a href={heylinkUrl} target="_blank" rel="noopener noreferrer" className="pj-btn-glass">
                  HeyLink ↗
                </a>
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="pj-btn-glass">
                  {isAr ? "خرائط جوجل ↗" : "Google Maps ↗"}
                </a>
              </div>
            </motion.article>
          </div>
        </div>
      </section>

      {/* 4. Venue Gallery (Replaces AI story photography) */}
      <section className="pj-section pj-section--alt">
        <div className="wrap">
          <div className="pj-sec-head">
            <div>
              <p className="pj-sec-eyebrow">
                {isAr ? "صور المكان · بارميجانو" : "Venue gallery · Parmejano"}
              </p>
              <h2 className="pj-sec-title">
                {isAr ? "أجواء كفر عبده من بره ومن جوه" : "Inside & outside Kafr Abdo"}
              </h2>
            </div>
          </div>

          <VenueGallery locale={locale} mapsUrl={mapsUrl} photos={photos} />
        </div>
      </section>

      {/* 5. Keywords Ticker */}
      <div className="pj-marquee" aria-hidden="true">
        <div className="pj-marquee-track">
          {[...keywords, ...keywords].map((word, idx) => (
            <span key={`${word}-${idx}`}>✦ {word}</span>
          ))}
        </div>
      </div>

      {/* 6. Live Category Snapshot */}
      <section className="pj-section">
        <div className="wrap">
          <div className="pj-sec-head">
            <div>
              <p className="pj-sec-eyebrow">
                {isAr ? "أقسام القائمة المرجعية" : "Reference menu breakdown"}
              </p>
              <h2 className="pj-sec-title">
                {isAr ? "تنوّع يغطّي كل الأذواق" : "A menu built for every craving"}
              </h2>
            </div>
            <Link href={`${root}/menu`} className="button">
              {isAr ? "افتح المنيو الكامل" : "Open full menu"}
            </Link>
          </div>
          <div className="pj-services-grid">
            {categoryStats.map((cat, i) => (
              <motion.article key={cat.slug} className="pj-service-card" {...fadeUp(i * 0.04)}>
                <strong style={{ fontSize: "1.1rem" }}>
                  {isAr ? cat.nameAr : cat.nameEn}
                </strong>
                <span className="pj-status-pill is-ref">
                  {cat.count} {isAr ? "أصناف" : "items"}
                </span>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Reported Services Verification Matrix */}
      <section className="pj-section pj-section--alt">
        <div className="wrap">
          <div className="pj-sec-head">
            <div>
              <p className="pj-sec-eyebrow">
                {isAr ? "حالة التحقق من الخدمات" : "Service verification status"}
              </p>
              <h2 className="pj-sec-title">
                {isAr ? "الخدمات المذكورة في المصادر العامة" : "Reported services & transparency"}
              </h2>
            </div>
          </div>

          <div className="pj-services-grid">
            {services.map((service, i) => {
              const isRef = service.verificationStatus === "published_reference";
              return (
                <motion.div key={service.id} className="pj-service-card" {...fadeUp(i * 0.05)}>
                  <span>{isAr ? service.labelAr : service.labelEn}</span>
                  <span className={`pj-status-pill ${isRef ? "is-ref" : "is-pending"}`}>
                    {isRef
                      ? isAr
                        ? "✓ مرجع منشور"
                        : "✓ Published reference"
                      : isAr
                        ? "● قيد التحقق"
                        : "● Pending verification"}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Honest Disclosure Footer Card */}
      <section className="pj-section">
        <div className="wrap">
          <motion.div className="pj-card pj-card--tomato" {...fadeUp(0)}>
            <h3>{isAr ? "إفصاح الشفافية" : "Transparency notice"}</h3>
            <p>{statusLabel}</p>
            <p style={{ fontSize: "0.9rem", opacity: 0.85 }}>
              {isAr
                ? `وضع التشغيل: ${isDemo ? "عرض تجريبي" : "مباشر"} · آخر مراجعة للبيانات: ${lastReviewedDate}`
                : `Mode: ${isDemo ? "Demo" : "Live"} · Last data review: ${lastReviewedDate}`}
            </p>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
