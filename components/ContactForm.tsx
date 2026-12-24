"use client";

import { useState, type FormEvent } from "react";

type Locale = "ar" | "en";

export function ContactForm({ locale }: { locale: Locale }) {
  const isAr = locale === "ar";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "sent" | "error">("idle");
  const [errorText, setErrorText] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("busy");
    setErrorText("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, message }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setStatus("error");
        setErrorText(
          data?.error ??
            (isAr ? "تأكد من صحة البيانات وحاول تاني." : "Please check your details and try again."),
        );
        return;
      }
      setStatus("sent");
      setName("");
      setPhone("");
      setMessage("");
    } catch {
      setStatus("error");
      setErrorText(
        isAr ? "تعذّر الإرسال حالياً. جرّب تاني." : "Unable to submit right now. Please try again.",
      );
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <label className="field-label">
        <span>{isAr ? "الاسم" : "Name"}</span>
        <input
          type="text"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={isAr ? "مثال: أحمد" : "e.g. Ahmed"}
        />
      </label>
      <label className="field-label">
        <span>{isAr ? "رقم الموبايل" : "Phone"}</span>
        <input
          type="tel"
          required
          dir="ltr"
          minLength={7}
          maxLength={25}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="01016256336"
        />
      </label>
      <label className="field-label">
        <span>{isAr ? "رسالتك" : "Message"}</span>
        <textarea
          required
          rows={4}
          minLength={5}
          maxLength={1000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            isAr
              ? "استفسارك عن المنيو أو المواعيد…"
              : "Your question about the menu or hours…"
          }
        />
      </label>
      <p className="field-note">
        {isAr
          ? "وضع العرض التجريبي: النموذج يتحقق من البيانات محلياً فقط ولا يرسل بريداً أو رسالة للمطعم."
          : "Demonstration mode: this form validates locally only and does not send an email or message to Parmejano."}
      </p>
      {status === "error" ? (
        <p className="form-alert is-error" role="alert">
          {errorText}
        </p>
      ) : null}
      {status === "sent" ? (
        <p className="form-alert is-ok" role="status">
          {isAr
            ? "تم استلام رسالتك التجريبية والتحقق منها بنجاح (لم تُرسل لمطعم فعلي)."
            : "Your demo inquiry was validated successfully (not sent to a live restaurant)."}
        </p>
      ) : null}
      <button type="submit" className="button" disabled={status === "busy"}>
        {status === "busy"
          ? isAr
            ? "جاري التحقق…"
            : "Validating…"
          : isAr
            ? "إرسال رسالة تجريبية"
            : "Send demo message"}
      </button>
    </form>
  );
}
