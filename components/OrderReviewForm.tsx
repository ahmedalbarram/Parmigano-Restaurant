"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

export function OrderReviewForm({
  orderToken,
  isAr,
}: {
  orderToken: string;
  isAr: boolean;
}) {
  const reduced = useReducedMotion();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [guestName, setGuestName] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<{
    rating: number;
    comment: string | null;
    guest_name: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/reviews?token=${encodeURIComponent(orderToken)}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((d) => {
        if (active && d?.review) setSubmitted(d.review);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [orderToken]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || submitted) return;
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderToken,
          rating,
          guestName: guestName.trim() || undefined,
          comment: comment.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data?.error ||
            (isAr ? "تعذّر إرسال التقييم." : "Could not submit review."),
        );
        return;
      }
      setSubmitted(data.review);
    } catch {
      setError(isAr ? "خطأ في الاتصال." : "Network error.");
    } finally {
      setBusy(false);
    }
  }

  if (submitted) {
    return (
      <motion.div
        className="rv-receipt-box is-done"
        initial={reduced ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="rv-receipt-stars" aria-label={`${submitted.rating} / 5`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className={n <= submitted.rating ? "is-on" : ""}>
              ★
            </span>
          ))}
        </div>
        <strong>
          {isAr
            ? "شكراً لتقييمك! رأيك وصل لإدارة بارميجانو."
            : "Thanks for your review! Shared with the Parmejano team."}
        </strong>
        {submitted.comment ? <p>“{submitted.comment}”</p> : null}
      </motion.div>
    );
  }

  return (
    <form className="rv-receipt-box" onSubmit={onSubmit}>
      <h3>
        {isAr
          ? "إزاي كانت تجربتك؟ قيّم طلبك"
          : "How was your order? Rate it"}
      </h3>
      <div className="rv-star-picker" role="radiogroup" aria-label={isAr ? "التقييم بالنجوم" : "Star rating"}>
        {[1, 2, 3, 4, 5].map((n) => {
          const active = n <= (hover || rating);
          return (
            <motion.button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} ${isAr ? "نجوم" : "stars"}`}
              className={`rv-star-btn ${active ? "is-on" : ""}`}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(n)}
              whileHover={reduced ? undefined : { scale: 1.18 }}
              whileTap={reduced ? undefined : { scale: 0.9 }}
            >
              ★
            </motion.button>
          );
        })}
      </div>
      <input
        type="text"
        maxLength={80}
        className="rv-input"
        placeholder={isAr ? "اسمك (اختياري)" : "Your name (optional)"}
        value={guestName}
        onChange={(e) => setGuestName(e.target.value)}
      />
      <textarea
        rows={2}
        maxLength={400}
        className="rv-input"
        placeholder={
          isAr
            ? "اكتب تعليق قصير عن الأكل أو التوصيل..."
            : "Share a short note about the pizza or delivery..."
        }
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      {error ? <p className="rv-form-error" role="alert">{error}</p> : null}
      <button type="submit" className="cta rv-submit-btn" disabled={busy}>
        {busy
          ? isAr
            ? "جاري الإرسال..."
            : "Sending..."
          : isAr
            ? "ابعت تقييمك"
            : "Submit review"}
      </button>
    </form>
  );
}
