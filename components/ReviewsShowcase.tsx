"use client";

import { motion, useReducedMotion } from "motion/react";
import type { PublicReview } from "@/lib/supabase-repo";

const TEMP_SHOWCASE_AR = [
  {
    id: "temp-1",
    rating: 5,
    guest_name: "أحمد س. · كفر عبده",
    comment: "العجينة خفيفة ومقرمشة من الأطراف زي بيتزا نابولي الحقيقية، وريحة الفرن باينة من أول قضمة.",
    tag: "مارجريتا نابوليتان",
  },
  {
    id: "temp-2",
    rating: 5,
    guest_name: "سلمى م. · رشدي",
    comment: "الجبنة بتمط وبتوصل سخنة جداً، والكابتشينو بعد البيتزا تجربة تانية لوحدها.",
    tag: "بيبروني + كابتشينو",
  },
  {
    id: "temp-3",
    rating: 5,
    guest_name: "كريم ح. · سيدي جابر",
    comment: "المكان رايق والخدمة سريعة، وفكرة اختيار الإضافات والطلب من الموقع مريحة جداً.",
    tag: "تروفل بيتزا",
  },
  {
    id: "temp-4",
    rating: 4,
    guest_name: "نور ع. · ستانلي",
    comment: "أول مرة أجرب بيتزا حلوة بالنوتيلا والبندق هنا، فعلاً تستاهل تتجرب مع أصحابك.",
    tag: "سويت بيتزا",
  },
];

const TEMP_SHOWCASE_EN = [
  {
    id: "temp-1",
    rating: 5,
    guest_name: "Ahmed S. · Kafr Abdo",
    comment: "Light, blistered crust just like real Naples dough — you taste the wood-fire char on the first bite.",
    tag: "Margherita",
  },
  {
    id: "temp-2",
    rating: 5,
    guest_name: "Salma M. · Roushdy",
    comment: "Arrived piping hot with an unreal cheese pull, and pairing it with their cappuccino hits different.",
    tag: "Pepperoni + Cappuccino",
  },
  {
    id: "temp-3",
    rating: 5,
    guest_name: "Karim H. · Sidi Gaber",
    comment: "Cozy spot, quick team, and customizing toppings straight from the site feels effortless.",
    tag: "Truffle Pizza",
  },
  {
    id: "temp-4",
    rating: 4,
    guest_name: "Nour A. · Stanley",
    comment: "Tried the sweet pizza for the first time with friends — easily our new late-night favorite.",
    tag: "Sweet Pizza",
  },
];

function Stars({ rating }: { rating: number }) {
  return (
    <span className="rv-stars" aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= rating ? "is-on" : ""}>
          ★
        </span>
      ))}
    </span>
  );
}

export function ReviewsShowcase({
  locale,
  reviews = [],
}: {
  locale: "ar" | "en";
  reviews?: PublicReview[];
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;

  const isTemp = reviews.length === 0;
  const items = isTemp
    ? isAr
      ? TEMP_SHOWCASE_AR
      : TEMP_SHOWCASE_EN
    : reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        guest_name: r.guest_name,
        comment: r.comment || (isAr ? "تجربة ممتازة في بارميجانو!" : "Great experience at Parmejano!"),
        tag: isAr ? "طلب مؤكد" : "Verified order",
      }));

  const avg =
    items.reduce((s, x) => s + x.rating, 0) / Math.max(1, items.length);

  return (
    <section className="rv-section" aria-labelledby="rv-heading">
      <div className="wrap rv-inner">
        <motion.div
          className="rv-head"
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.52, ease }}
        >
          <div className="rv-head-copy">
            <span className="rv-eyebrow">
              <i aria-hidden="true" />
              {isAr ? "تقييمات العملاء · كفر عبده" : "Guest reviews · Kafr Abdo"}
            </span>
            <h2 id="rv-heading">
              {isAr ? (
                <>
                  قالوا عن <span className="rv-accent">بارميجانو</span>
                </>
              ) : (
                <>
                  What guests say about <span className="rv-accent">Parmejano</span>
                </>
              )}
            </h2>
            {isTemp ? (
              <p className="rv-temp-note">
                {isAr
                  ? "نماذج عرض مؤقتة — بمجرد استلام الطلبات وإرسال تقييمات العملاء، تظهر التقييمات الحقيقية هنا تلقائياً."
                  : "Temporary preview quotes — real customer order reviews replace these automatically once submitted."}
              </p>
            ) : null}
          </div>

          <div className="rv-score-pill">
            <strong dir="ltr">{avg.toFixed(1)}</strong>
            <div>
              <Stars rating={Math.round(avg)} />
              <span>
                {isAr
                  ? `${items.length} تقييم`
                  : `${items.length} review${items.length === 1 ? "" : "s"}`}
              </span>
            </div>
          </div>
        </motion.div>

        <div className="rv-grid">
          {items.map((item, idx) => (
            <motion.article
              key={item.id}
              className="rv-card"
              initial={reduced ? false : { opacity: 0, y: 26, scale: 0.96 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.46, delay: idx * 0.08, ease }}
              whileHover={reduced ? undefined : { y: -6 }}
            >
              <span className="rv-quote-mark" aria-hidden="true">
                “
              </span>
              <div className="rv-card-top">
                <Stars rating={item.rating} />
                <span className="rv-tag">{item.tag}</span>
              </div>
              <p className="rv-comment">{item.comment}</p>
              <div className="rv-author">
                <span className="rv-avatar" aria-hidden="true">
                  {[...item.guest_name][0] ?? "P"}
                </span>
                <strong>{item.guest_name}</strong>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
