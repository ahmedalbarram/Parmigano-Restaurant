"use client";

import { useState, type FormEvent } from "react";

type Locale = "ar" | "en";

export function ReservationForm({ locale }: { locale: Locale }) {
  const isAr = locale === "ar";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("19:00");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !date) return;
    setSubmitted(true);
  }

  return (
    <form className="contact-form" onSubmit={onSubmit}>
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
      <div className="field-row">
        <label className="field-label">
          <span>{isAr ? "عدد الأفراد" : "Guests"}</span>
          <input
            type="number"
            min={1}
            max={20}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value) || 2)}
          />
        </label>
        <label className="field-label">
          <span>{isAr ? "التاريخ" : "Date"}</span>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label className="field-label">
          <span>{isAr ? "الوقت المفضّل" : "Preferred time"}</span>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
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
            isAr ? "جلسة داخلية، مناسبة، أو أي ملاحظة…" : "Indoor seating, occasion, or note…"
          }
        />
      </label>
      <p className="field-note">
        {isAr
          ? "تنبيه مهم: الحجز الإلكتروني غير مفعّل بعد. هذا النموذج يعرض تجربة طلب حجز مبدئي فقط لحين تأكيد المالك. للحجز أو الاستفسار يُرجى الاتصال بالرقم 01016256336."
          : "Notice: online reservations are not live yet. This form demonstrates a pending reservation request only. For direct inquiries, call 01016256336."}
      </p>
      {submitted ? (
        <p className="form-alert is-ok" role="status">
          {isAr
            ? `تم تسجيل طلب حجز تجريبي باسم ${name} (${guests} أفراد · ${date} الساعة ${time}) — الحالة: قيد المراجعة التجريبية، غير مؤكد فعلياً.`
            : `Demo reservation request captured for ${name} (${guests} guests · ${date} at ${time}) — Status: pending demo review, NOT confirmed.`}
        </p>
      ) : null}
      <button type="submit" className="button">
        {isAr ? "إرسال طلب حجز تجريبي" : "Submit demo reservation request"}
      </button>
    </form>
  );
}
