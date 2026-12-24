"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { latinDigits, normalizeCustomerPhone, type CustomerLabels } from "@/lib/customer-account";

type Method = "email" | "phone";
type Destination = { email: string } | { phone: string };

export function CustomerLogin({ locale, labels, invalidLink }: {
  locale: "ar" | "en";
  labels: CustomerLabels;
  invalidLink: boolean;
}) {
  const router = useRouter();
  const [method, setMethod] = useState<Method>("email");
  const [value, setValue] = useState("");
  const [destination, setDestination] = useState<Destination>();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [retryAt, setRetryAt] = useState(0);
  const [error, setError] = useState<string>(invalidLink ? labels.linkError : "");

  async function send() {
    if (busy || Date.now() < retryAt) return;
    const phone = method === "phone" ? normalizeCustomerPhone(value) : null;
    if (method === "phone" && !phone) {
      setError(labels.invalidPhone);
      return;
    }
    const target = destination ?? (phone ? { phone } : { email: value.trim() });
    setBusy(true);
    setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const result = await supabase?.auth.signInWithOtp("email" in target
        ? { ...target, options: {
            emailRedirectTo: location.origin + "/auth/customer/callback?locale=" + locale,
            shouldCreateUser: true,
          } }
        : { ...target, options: { shouldCreateUser: true, channel: "sms" } });
      if (!result || result.error) throw new Error("send");
      setDestination(target);
      setRetryAt(Date.now() + 60_000);
    } catch {
      setError(labels.sendError);
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!destination) return send();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const token = latinDigits(code.trim());
      const result = await supabase?.auth.verifyOtp("email" in destination
        ? { ...destination, token, type: "email" }
        : { ...destination, token, type: "sms" });
      if (!result?.data.session || result.error) throw new Error("verify");
      router.replace("/" + locale + "/account");
      router.refresh();
    } catch {
      setError(labels.invalidCode);
      setBusy(false);
    }
  }

  return (
    <div className="customer-card customer-login">
      <h1>{labels.login}</h1>
      <p>{labels.intro}</p>
      {!destination && <div className="customer-method">
        {(["email", "phone"] as const).map(option => (
          <button key={option} type="button" disabled={busy} aria-pressed={method === option}
            onClick={() => { setMethod(option); setValue(""); setError(""); setRetryAt(0); }}>
            {labels[option]}
          </button>
        ))}
      </div>}
      <form onSubmit={submit}>
        {destination ? (
          <>
            <p role="status">{method === "phone" ? labels.smsSent : labels.emailSent}</p>
            <label>{labels.code}
              <input autoComplete="one-time-code" inputMode="numeric" dir="ltr"
                required minLength={6} maxLength={10} value={code}
                onChange={event => setCode(event.target.value)} />
            </label>
          </>
        ) : (
          <label>{labels[method]}
            <input type={method === "phone" ? "tel" : "email"} dir="ltr"
              autoComplete={method === "phone" ? "tel" : "email"}
              required maxLength={254} value={value}
              onChange={event => setValue(event.target.value)} />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="cta" disabled={busy} type="submit">
          {destination ? labels.verify : method === "email" ? labels.sendEmail : labels.send}
        </button>
      </form>
      {destination && <div className="customer-links">
        <button disabled={busy} type="button" onClick={() => {
          setDestination(undefined); setCode(""); setError(""); setRetryAt(0);
        }}>{labels.change}</button>
        <button disabled={busy} type="button" onClick={() => {
          if (Date.now() < retryAt) {
            setError(locale === "ar" ? "استنى دقيقة قبل ما تطلب رسالة تانية." : "Wait a minute before requesting another message.");
          } else {
            void send();
          }
        }}>{labels.resend}</button>
      </div>}
    </div>
  );
}
