"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type FaqItem = {
  category: "ordering" | "location" | "menu" | "demo";
  q: string;
  a: string;
};

export function FaqExperience({
  locale,
  root,
  address,
  landmark,
  phoneLocal,
  phoneHref,
  hoursLabel,
  hoursNote,
  talabatUrl,
}: {
  locale: "ar" | "en";
  root: string;
  address: string;
  landmark: string;
  phoneLocal: string;
  phoneHref: string;
  hoursLabel: string;
  hoursNote: string;
  talabatUrl: string;
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;

  const [tab, setTab] = useState<"all" | FaqItem["category"]>("all");
  const [openIdx, setOpenIdx] = useState<number>(0);

  const tabs: { id: "all" | FaqItem["category"]; label: string }[] = [
    { id: "all", label: isAr ? "الكل" : "All" },
    { id: "ordering", label: isAr ? "الطلب والتوصيل" : "Ordering" },
    { id: "location", label: isAr ? "الموقع والمواعيد" : "Location & hours" },
    { id: "menu", label: isAr ? "المنيو والأسعار" : "Menu & pricing" },
    { id: "demo", label: isAr ? "الشفافية والعرض التجريبي" : "Demo notice" },
  ];

  const items: FaqItem[] = [
    {
      category: "ordering",
      q: isAr ? "إزاي أطلب توصيل من بارميجانو؟" : "How do I order delivery?",
      a: isAr
        ? "الطلب الفعلي للتوصيل يتم حالياً عبر صفحة بارميجانو على منصة طلبات. داخل هذا الموقع يمكنك تصفّح المنيو الكامل وحساب الإضافات بشكل تفاعلي."
        : "Live delivery orders currently go through Parmejano's page on Talabat. Inside this site you can browse the full reference menu and calculate extras interactively.",
    },
    {
      category: "ordering",
      q: isAr ? "هل الحجز الإلكتروني مفعّل؟" : "Are online reservations live?",
      a: isAr
        ? `لا — صفحة الحجز تعرض نموذج طلب مبدئي تجريبي فقط. للتأكد من توافر طاولة اتصل مباشرة على ${phoneLocal}.`
        : `No — the reservations page is a demo preview only. Call ${phoneLocal} directly to check table availability.`,
    },
    {
      category: "location",
      q: isAr ? "فين مكان بارميجانو بالضبط؟" : "Where is Parmejano located?",
      a: `${address} — ${landmark}`,
    },
    {
      category: "location",
      q: isAr ? "إيه مواعيد العمل اليومية؟" : "What are the opening hours?",
      a: `${hoursLabel}. ${hoursNote}`,
    },
    {
      category: "menu",
      q: isAr ? "هل كل الأسعار المعروضة نهائية؟" : "Are all displayed prices final?",
      a: isAr
        ? "الأسعار المعروضة هي أسعار مرجعية منشورة للعرض التجريبي وتخضع لتأكيد المالك النهائي. الأصناف التي يوجد فيها تعارض بين المصادر (مثل أجنحة الدجاج أو ريد بُل) تحمل شارة «قيد المراجعة»."
        : "Displayed prices are published reference figures in demo mode pending final owner confirmation. Items with known source conflicts (like chicken wings or Red Bull) display a conflict badge.",
    },
    {
      category: "menu",
      q: isAr ? "ليه «بيتزا سوداء / Black Pizza» مش ظاهرة في المنيو؟" : "Why isn't Black Pizza published?",
      a: isAr
        ? "لأننا التزمنا بعدم نشر أي صنف غير مؤكد السعر أو المكونات. الصنف محفوظ في قاعدة البيانات كـ unpublished لحين تأكيد المالك."
        : "We avoid publishing items whose price, ingredients, or availability are unverified. Black Pizza stays unpublished in data/menu.json until confirmed.",
    },
    {
      category: "demo",
      q: isAr ? "هل الموقع ده الموقع الرسمي للمطعم؟" : "Is this the official Parmejano website?",
      a: isAr
        ? "لا — هذا نموذج موقع غير رسمي (Concept Demo) في وضع العرض التجريبي لحين اعتماد المالك، ولا يقبل مدفوعات أو طلبات حقيقية."
        : "No — this is an unofficial website concept in demonstration mode until owner confirmation. No live payments or real orders are processed.",
    },
  ];

  const visible = tab === "all" ? items : items.filter((item) => item.category === tab);

  return (
    <main id="main" className="pj-page">
      <section className="pj-hero pj-hero--basil">
        <div className="pj-hero-grain" aria-hidden="true" />
        <div className="wrap pj-hero-grid">
          <motion.div
            className="pj-hero-copy"
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <span className="pj-eyebrow-pill">
              <span className="pj-dot" aria-hidden="true" />
              {isAr ? "الأسئلة الشائعة · بارميجانو" : "FAQ · Parmejano"}
            </span>
            <h1 className="pj-hero-title">
              {isAr ? "كل اللي محتاج " : "Answers before "}
              <span className="pj-hero-accent">
                {isAr ? "تعرفه" : "you visit"}
              </span>
            </h1>
            <p className="pj-hero-lead">
              {isAr
                ? "إجابات سريعة وشفافة عن المنيو، الأسعار المرجعية، التوصيل عبر طلبات، الموقع، وحالة الموقع التجريبي."
                : "Quick, transparent answers about the reference menu, Talabat delivery, Kafr Abdo location, and demo mode."}
            </p>
            <div className="pj-hero-actions">
              <Link href={`${root}/menu`} className="pj-btn-butter">
                {isAr ? "تصفّح المنيو الكامل" : "Browse full menu"}
              </Link>
              <a href={talabatUrl} target="_blank" rel="noopener noreferrer" className="pj-btn-glass">
                {isAr ? "طلبات ↗" : "Talabat ↗"}
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="pj-section">
        <div className="wrap" style={{ display: "grid", gap: "1.5rem" }}>
          <div className="pm-cat-strip">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`pm-cat-pill ${tab === t.id ? "is-active" : ""}`}
                onClick={() => {
                  setTab(t.id);
                  setOpenIdx(0);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="pj-faq-list">
            {visible.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className="pj-faq-item">
                  <button
                    type="button"
                    className="pj-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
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

          <div className="pj-card pj-card--tomato">
            <h3>{isAr ? "لسه عندك سؤال؟" : "Still have a question?"}</h3>
            <p>
              {isAr
                ? "اتصل مباشرة على فرع كفر عبده أو ابعت استفسارك من صفحة التواصل."
                : "Call our Kafr Abdo branch directly or send a demo inquiry from Contact."}
            </p>
            <div className="pj-hero-actions">
              <a href={phoneHref} className="pj-btn-butter" dir="ltr">
                📞 {phoneLocal}
              </a>
              <Link href={`${root}/contact`} className="pj-btn-glass">
                {isAr ? "صفحة التواصل" : "Contact page"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
