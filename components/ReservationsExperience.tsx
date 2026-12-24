"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { VenueGallery } from "@/components/VenueGallery";
import type { VenuePhoto } from "@/lib/parmejano-gallery";

const TIME_SLOTS = [
  "13:30",
  "15:00",
  "16:30",
  "18:00",
  "19:30",
  "20:30",
  "21:30",
  "22:30",
  "23:30",
];

export function ReservationsExperience({
  locale,
  root,
  brandName,
  arabicName,
  address,
  phoneLocal,
  phoneHref,
  hoursLabel,
  photos,
}: {
  locale: "ar" | "en";
  root: string;
  brandName: string;
  arabicName: string;
  address: string;
  phoneLocal: string;
  phoneHref: string;
  hoursLabel: string;
  photos?: VenuePhoto[];
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;

  const [guests, setGuests] = useState(4);
  const [seating, setSeating] = useState<"indoor" | "family" | "quick">("indoor");
  const [occasion, setOccasion] = useState<"casual" | "birthday" | "gathering" | "date">("casual");
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [time, setTime] = useState("19:30");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [formError, setFormError] = useState("");

  const seatingOptions = [
    {
      id: "indoor" as const,
      title: isAr ? "جلسة داخلية" : "Indoor table",
      sub: isAr ? "أجواء هادئة مريحة" : "Cozy dining room",
    },
    {
      id: "family" as const,
      title: isAr ? "طاولة عائلية" : "Family table",
      sub: isAr ? "مثالية للمجموعات" : "Spacious for groups",
    },
    {
      id: "quick" as const,
      title: isAr ? "سريع وعفوي" : "Quick bite",
      sub: isAr ? "تجهيز سريع للطلب" : "Faster turnaround",
    },
  ];

  const occasionOptions = [
    { id: "casual" as const, label: isAr ? "عشاء عادي" : "Casual dinner" },
    { id: "birthday" as const, label: isAr ? "عيد ميلاد" : "Birthday" },
    { id: "gathering" as const, label: isAr ? "عزومة أصحاب" : "Friends gathering" },
    { id: "date" as const, label: isAr ? "خروجة خاصة" : "Special night" },
  ];

  const seatingLabel = seatingOptions.find((o) => o.id === seating)?.title ?? "";
  const occasionLabel = occasionOptions.find((o) => o.id === occasion)?.label ?? "";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError(isAr ? "اكتب اسمك الأول للمتابعة." : "Please enter your name.");
      return;
    }
    if (phone.trim().length < 7) {
      setFormError(isAr ? "اكتب رقم موبايل صالح للتجربة." : "Please enter a demo phone number.");
      return;
    }
    setFormError("");
    const code = `PMJ-${Date.now().toString(36).slice(-5).toUpperCase()}`;
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceCode: code,
          guestName: name.trim(),
          guestPhone: phone.trim(),
          partySize: guests,
          seating,
          occasion,
          date,
          time,
          notes: notes.trim() || undefined,
        }),
      });
      if (!res.ok) {
        setFormError(
          isAr ? "تعذّر حفظ طلب الحجز. حاول تاني." : "Could not save reservation request.",
        );
        return;
      }
      setSubmittedRef(code);
    } catch {
      setSubmittedRef(code);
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

  return (
    <main id="main" className="pj-page">
      {/* 1. Espresso Hero */}
      <section className="pj-hero pj-hero--espresso">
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
              {isAr ? "حجز الطاولات · عرض تجريبي" : "Reservations · Demo experience"}
            </span>
            <h1 className="pj-hero-title">
              {isAr ? "احجز طاولتك " : "Request your table "}
              <span className="pj-hero-accent">
                {isAr ? "تجريبياً" : "preview"}
              </span>
            </h1>
            <p className="pj-hero-lead">
              {isAr
                ? "جرّب تجربة اختيار الطاولة والموعد بتذكرة حية تتحدث فوراً. الحجز الإلكتروني غير مفعّل فعلياً لحين اعتماد المالك — وللاستفسار الفوري اتصل على 01016256336."
                : "Try the interactive table request flow with a live ticket preview. Live online confirmation stays disabled until owner approval — call 01016256336 for direct inquiries."}
            </p>
            <div className="pj-hero-actions">
              <a href="#booking" className="pj-btn-butter">
                {isAr ? "ابدأ اختيار الطاولة" : "Start table request"}
              </a>
              <a href={phoneHref} className="pj-btn-glass" dir="ltr">
                📞 {phoneLocal}
              </a>
            </div>
          </motion.div>

          <motion.div
            className="pj-hero-media"
            initial={reduced ? false : { opacity: 0, scale: 0.94, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.72, delay: 0.1, ease }}
          >
            <div className="pj-arch-frame">
              <img
                src="/media/parmejano/photos/photo-15.jpg"
                alt={isAr ? "أجواء الطاولات في بارميجانو" : "Parmejano dining atmosphere"}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Interactive Reservation Builder + Live Ticket */}
      <section id="booking" className="pj-section">
        <div className="wrap pj-res-layout">
          <div className="pj-res-card">
            <AnimatePresence mode="wait">
              {submittedRef ? (
                <motion.div
                  key="confirmed"
                  initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease }}
                  style={{ display: "grid", gap: "1.1rem" }}
                >
                  <span className="pj-status-pill is-pending" style={{ fontSize: "0.85rem" }}>
                    {isAr ? "● قيد المراجعة التجريبية (غير مؤكد)" : "● Pending demo review (NOT confirmed)"}
                  </span>
                  <h2 className="pj-sec-title" style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>
                    {isAr ? "تم تسجيل طلبك التجريبي بنجاح!" : "Demo reservation request captured!"}
                  </h2>
                  <p style={{ margin: 0, lineHeight: 1.65, opacity: 0.85 }}>
                    {isAr
                      ? `رقم المرجع التجريبي: ${submittedRef}. لم يتم إرسال هذا الطلب لمطعم فعلي. للحجز المباشر يُرجى الاتصال بالرقم ${phoneLocal}.`
                      : `Demo reference: ${submittedRef}. Nothing was sent to a live restaurant. For real bookings, please call ${phoneLocal}.`}
                  </p>
                  <div className="pj-hero-actions">
                    <button
                      type="button"
                      className="button"
                      onClick={() => setSubmittedRef(null)}
                    >
                      {isAr ? "تعديل أو طلب جديد" : "Edit or new request"}
                    </button>
                    <Link href={`${root}/menu`} className="button ghost">
                      {isAr ? "تصفّح المنيو" : "Browse menu"}
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={onSubmit}
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ display: "grid", gap: "1.35rem" }}
                  noValidate
                >
                  <div>
                    <p className="pj-sec-eyebrow">
                      {isAr ? "خطوة بخطوة" : "Step by step"}
                    </p>
                    <h2 className="pj-sec-title" style={{ fontSize: "clamp(1.4rem, 2.6vw, 1.95rem)" }}>
                      {isAr ? "جهّز تفاصيل زيارتك" : "Customize your visit"}
                    </h2>
                  </div>

                  {/* Guest Stepper */}
                  <div className="pj-group">
                    <span className="pj-group-label">{isAr ? "عدد الأفراد" : "Party size"}</span>
                    <div className="pj-stepper">
                      <button
                        type="button"
                        className="pj-step-btn"
                        aria-label={isAr ? "قلّل العدد" : "Decrease guests"}
                        onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      >
                        −
                      </button>
                      <motion.span
                        key={guests}
                        className="pj-step-count"
                        initial={reduced ? false : { scale: 0.78, opacity: 0.6 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 420, damping: 24 }}
                      >
                        {guests}
                      </motion.span>
                      <button
                        type="button"
                        className="pj-step-btn"
                        aria-label={isAr ? "زوّد العدد" : "Increase guests"}
                        onClick={() => setGuests((g) => Math.min(20, g + 1))}
                      >
                        +
                      </button>
                      {[2, 4, 6, 8, 10].map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={`pj-time-pill ${guests === n ? "is-active" : ""}`}
                          onClick={() => setGuests(n)}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Seating Cards */}
                  <div className="pj-group">
                    <span className="pj-group-label">
                      {isAr ? "تفضيل الجلسة" : "Seating preference"}
                    </span>
                    <div className="pj-option-grid">
                      {seatingOptions.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`pj-option-card ${seating === opt.id ? "is-active" : ""}`}
                          onClick={() => setSeating(opt.id)}
                        >
                          <strong>{opt.title}</strong>
                          <span>{opt.sub}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Date + Time Slots */}
                  <div className="pj-group">
                    <label className="field-label">
                      <span>{isAr ? "التاريخ" : "Date"}</span>
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                    </label>
                  </div>

                  <div className="pj-group">
                    <span className="pj-group-label">
                      {isAr ? "الوقت المفضّل (بتوقيت القاهرة)" : "Preferred time (Cairo)"}
                    </span>
                    <div className="pj-time-grid">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          dir="ltr"
                          className={`pj-time-pill ${time === slot ? "is-active" : ""}`}
                          onClick={() => setTime(slot)}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Occasion Chips */}
                  <div className="pj-group">
                    <span className="pj-group-label">{isAr ? "المناسبة" : "Occasion"}</span>
                    <div className="pj-time-grid">
                      {occasionOptions.map((occ) => (
                        <button
                          key={occ.id}
                          type="button"
                          className={`pj-time-pill ${occasion === occ.id ? "is-active" : ""}`}
                          onClick={() => setOccasion(occ.id)}
                        >
                          {occ.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Guest Info */}
                  <div className="field-row">
                    <label className="field-label">
                      <span>{isAr ? "الاسم" : "Guest name"}</span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={isAr ? "مثال: محمد علي" : "e.g. Mohamed Ali"}
                      />
                    </label>
                    <label className="field-label">
                      <span>{isAr ? "رقم الموبايل" : "Phone"}</span>
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="010 •••• 0000"
                      />
                    </label>
                  </div>

                  <label className="field-label">
                    <span>{isAr ? "ملاحظات اختيارية" : "Optional notes"}</span>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        isAr ? "أي طلبات إضافية للتجربة…" : "Any preferences for your visit…"
                      }
                    />
                  </label>

                  {formError ? (
                    <p className="form-alert is-error" role="alert">
                      {formError}
                    </p>
                  ) : null}

                  <button type="submit" className="button">
                    {isAr ? "إرسال طلب الحجز التجريبي" : "Submit demo reservation request"}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* Live Perforated Ticket Preview */}
          <aside className="pj-ticket" aria-live="polite">
            <div className="pj-ticket-head">
              <strong className="pj-ticket-brand">
                {isAr ? arabicName : brandName}
              </strong>
              <span className="pj-ticket-badge">
                {submittedRef ?? (isAr ? "مسودة تذكرة" : "Draft pass")}
              </span>
            </div>

            <div className="pj-ticket-rows">
              <div className="pj-ticket-row">
                <span>{isAr ? "الاسم" : "Guest"}</span>
                <strong>{name.trim() || (isAr ? "ضيف بارميجانو" : "Parmejano guest")}</strong>
              </div>
              <div className="pj-ticket-row">
                <span>{isAr ? "الأفراد" : "Party"}</span>
                <strong>
                  {guests} {isAr ? "أفراد" : guests === 1 ? "guest" : "guests"}
                </strong>
              </div>
              <div className="pj-ticket-row">
                <span>{isAr ? "الجلسة" : "Seating"}</span>
                <strong>{seatingLabel}</strong>
              </div>
              <div className="pj-ticket-row">
                <span>{isAr ? "المناسبة" : "Occasion"}</span>
                <strong>{occasionLabel}</strong>
              </div>
              <div className="pj-ticket-row">
                <span>{isAr ? "التاريخ" : "Date"}</span>
                <strong dir="ltr">{date}</strong>
              </div>
              <div className="pj-ticket-row">
                <span>{isAr ? "الوقت" : "Time"}</span>
                <strong dir="ltr">{time}</strong>
              </div>
              <div className="pj-ticket-row">
                <span>{isAr ? "الحالة" : "Status"}</span>
                <strong style={{ color: "#ffd06b" }}>
                  {submittedRef
                    ? isAr
                      ? "قيد المراجعة التجريبية"
                      : "Pending demo review"
                    : isAr
                      ? "معاينة حية"
                      : "Live preview"}
                </strong>
              </div>
            </div>

            <div className="pj-ticket-foot">
              <p style={{ margin: "0 0 0.4rem" }}>{address}</p>
              <p style={{ margin: 0 }}>
                {isAr
                  ? "تنبيه: الحجز غير مؤكد فعلياً في وضع العرض التجريبي."
                  : "Notice: bookings are not confirmed in demo mode."}
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* 3. Helpful Cards Row */}
      <section className="pj-section pj-section--alt">
        <div className="wrap pj-bento">
          <motion.article className="pj-card pj-card--span-4" {...fadeUp(0)}>
            <div className="pj-card-icon" aria-hidden="true">
              📞
            </div>
            <h3>{isAr ? "للحجز المباشر" : "Direct inquiries"}</h3>
            <p>{isAr ? "تواصل هاتفياً مع الفرع مباشرة:" : "Call the branch directly:"}</p>
            <a href={phoneHref} dir="ltr" className="parmejano-link" style={{ fontSize: "1.15rem" }}>
              {phoneLocal}
            </a>
          </motion.article>

          <motion.article className="pj-card pj-card--span-4" {...fadeUp(0.08)}>
            <div className="pj-card-icon" aria-hidden="true">
              🕒
            </div>
            <h3>{isAr ? "مواعيد العمل المرجعية" : "Reported hours"}</h3>
            <p>{hoursLabel}</p>
            <p style={{ fontSize: "0.86rem", opacity: 0.72 }}>
              {isAr ? "قيد تأكيد المالك قبل الإطلاق." : "Pending owner confirmation."}
            </p>
          </motion.article>

          <motion.article className="pj-card pj-card--span-4 pj-card--basil" {...fadeUp(0.14)}>
            <div className="pj-card-icon" aria-hidden="true">
              🎉
            </div>
            <h3>{isAr ? "عندك عزومة كبيرة؟" : "Planning a group night?"}</h3>
            <p>
              {isAr
                ? "جرّب حاسبة العزومة عشان تعرف العدد المناسب من البيتزا والمشروبات."
                : "Try the party calculator to estimate pizzas, slices, and drinks."}
            </p>
            <Link href={`${root}#party`} className="pj-btn-butter">
              {isAr ? "افتح حاسبة العزومة" : "Open party calculator"}
            </Link>
          </motion.article>
        </div>
      </section>
      {/* 4. Venue Gallery Preview */}
      <section className="pj-section">
        <div className="wrap">
          <div className="pj-sec-head">
            <div>
              <p className="pj-sec-eyebrow">
                {isAr ? "أجواء المكان" : "Dining atmosphere"}
              </p>
              <h2 className="pj-sec-title">
                {isAr ? "معرض صور بارميجانو" : "Parmejano space gallery"}
              </h2>
            </div>
          </div>
          <VenueGallery
            locale={locale}
            mapsUrl="https://www.google.com/maps/search/?api=1&query=Parmejano+Kafr+Abdo+Alexandria"
            photos={photos}
            compact
            offset={16}
            limit={6}
          />
        </div>
      </section>
    </main>
  );
}
