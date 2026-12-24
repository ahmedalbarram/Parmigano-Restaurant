"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { ParmejanoLogo } from "@/components/ParmejanoLogo";
import { Arrow, Oven } from "@/components/Graphics";

const EMBERS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37 + 8) % 96}%`,
  size: 4 + ((i * 5) % 7),
  delay: `${((i * 0.63) % 7).toFixed(2)}s`,
  dur: `${(6 + ((i * 1.3) % 5)).toFixed(1)}s`,
  drift: `${((i % 2 ? 1 : -1) * (14 + ((i * 7) % 26)))}px`,
}));

export function StaffLoginForm({
  locale,
  root,
  unauthorizedEmail,
  portal = "staff",
}: {
  locale: "ar" | "en";
  root: string;
  unauthorizedEmail?: string | null;
  portal?: "staff" | "admin";
}) {
  const isAdminPortal = portal === "admin";
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const [success, setSuccess] = useState(false);

  function fail(msg: string) {
    setError(msg);
    setShake((n) => n + 1);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setError("");

    const rawId = email.trim().toLowerCase();
    const trimmedEmail =
      isAdminPortal && rawId && !rawId.includes("@")
        ? `${rawId}@parmejano.com`
        : rawId;
    if (!trimmedEmail || !password) {
      fail(
        isAr
          ? "من فضلك أدخل البريد الإلكتروني وكلمة المرور."
          : "Please enter both email and password.",
      );
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      fail(
        isAr
          ? "إعدادات الاتصال بقاعدة البيانات غير متوفرة حالياً."
          : "Supabase connection is not configured.",
      );
      return;
    }

    setBusy(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (signInError) {
        fail(
          isAr
            ? "بيانات الدخول غير صحيحة. تأكد من البيانات وكلمة المرور."
            : "Invalid credentials. Please check your username/email and password.",
        );
        return;
      }

      setSuccess(true);
      window.setTimeout(
        () => {
          router.replace(`${root}/${portal}`);
          router.refresh();
        },
        reduced ? 0 : 650,
      );
    } catch {
      fail(
        isAr
          ? "تعذّر الاتصال بخادم تسجيل الدخول. حاول مرة أخرى."
          : "Could not reach the authentication server. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  const roles = [
    {
      key: "owner",
      icon: "★",
      title: isAr ? "المالك / المدير" : "Owner / Manager",
      text: isAr
        ? "الطلبات، الحجوزات، أسعار المنيو، والرسائل."
        : "Orders, bookings, menu prices and messages.",
    },
    {
      key: "kitchen",
      icon: "♨",
      title: isAr ? "المطبخ" : "Kitchen",
      text: isAr
        ? "الطلبات الحية، الحجوزات، وتوافر الأصناف."
        : "Live orders, bookings and item availability.",
    },
  ];

  return (
    <main id="main" className="sp-login">
      {/* Art side */}
      <aside className="sp-login-art" aria-hidden="true">
        <div className="sp-art-glow" />
        <div className="sp-art-grain" />
        {EMBERS.map((em, i) => (
          <span
            key={i}
            className="sp-ember"
            style={
              {
                left: em.left,
                width: em.size,
                height: em.size,
                animationDelay: em.delay,
                animationDuration: em.dur,
                "--drift": em.drift,
              } as React.CSSProperties
            }
          />
        ))}
        <motion.div
          className="sp-art-oven"
          initial={reduced ? false : { scale: 0.7, opacity: 0, rotate: -8 }}
          animate={reduced ? undefined : { scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 140, damping: 16, delay: 0.1 }}
        >
          <Oven />
          <span className="sp-oven-flame" />
        </motion.div>
        <div className="sp-art-copy">
          <p className="sp-art-kicker">True Neapolitan Mastery</p>
          <p className="sp-art-line">
            {isAr ? "النار شغّالة. الطلبات بتوصل." : "The oven is lit. Orders are landing."}
          </p>
        </div>
        <div className="sp-art-checker" />
      </aside>

      {/* Form side */}
      <section className="sp-login-panel">
        <motion.div
          key={shake}
          className="sp-login-card"
          initial={reduced ? false : { opacity: 0, y: 26, scale: 0.98 }}
          animate={
            reduced
              ? undefined
              : shake > 0
                ? { opacity: 1, y: 0, scale: 1, x: [0, -10, 9, -6, 4, 0] }
                : { opacity: 1, y: 0, scale: 1 }
          }
          transition={{ duration: shake > 0 ? 0.42 : 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="sp-login-logo">
            <ParmejanoLogo showTagline />
          </div>

          <div className="sp-login-head">
            <span className="sp-chip">
              <i aria-hidden="true" />
              {isAdminPortal
                ? isAr
                  ? "لوحة الأدمن"
                  : "Admin console"
                : isAr
                  ? "بوابة الفريق"
                  : "Team portal"}
            </span>
            <h1>
              {isAdminPortal
                ? isAr
                  ? "دخول الأدمن"
                  : "Admin sign in"
                : isAr
                  ? "تسجيل دخول الموظفين"
                  : "Staff sign in"}
            </h1>
            <p>
              {isAr
                ? "ادخل بحسابك لإدارة الطلبات والمنيو لحظة بلحظة."
                : "Sign in to run live orders and the menu in real time."}
            </p>
          </div>

          <div className="sp-roles" hidden={isAdminPortal}>
            {roles.map((r, i) => (
              <motion.div
                key={r.key}
                className="sp-role"
                data-role={r.key}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={reduced ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.25 + i * 0.1 }}
              >
                <span className="sp-role-ic" aria-hidden="true">
                  {r.icon}
                </span>
                <div>
                  <strong>{r.title}</strong>
                  <span>{r.text}</span>
                </div>
              </motion.div>
            ))}
          </div>

          <AnimatePresence>
            {unauthorizedEmail ? (
              <motion.div
                className="sp-alert is-warn"
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                {isAr
                  ? `الحساب (${unauthorizedEmail}) ليس ضمن الموظفين النشطين.`
                  : `Account (${unauthorizedEmail}) is not an active staff member.`}
              </motion.div>
            ) : null}
            {error ? (
              <motion.div
                className="sp-alert is-error"
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                {error}
              </motion.div>
            ) : null}
          </AnimatePresence>

          <form className="sp-form" onSubmit={onSubmit} noValidate>
            <label className="sp-field">
              <input
                id="staff-email"
                type={isAdminPortal ? "text" : "email"}
                name="email"
                dir="ltr"
                autoComplete={isAdminPortal ? "username" : "email"}
                placeholder=" "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy || success}
                required
              />
              <span className="sp-field-label">
                {isAdminPortal
                  ? isAr
                    ? "اسم المستخدم"
                    : "Username"
                  : isAr
                    ? "البريد الإلكتروني"
                    : "Email address"}
              </span>
            </label>

            <label className="sp-field">
              <input
                id="staff-password"
                type={showPass ? "text" : "password"}
                name="password"
                dir="ltr"
                autoComplete="current-password"
                placeholder=" "
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy || success}
                required
              />
              <span className="sp-field-label">
                {isAr ? "كلمة المرور" : "Password"}
              </span>
              <button
                type="button"
                className="sp-pass-toggle"
                onClick={() => setShowPass((s) => !s)}
                aria-label={
                  showPass
                    ? isAr
                      ? "إخفاء كلمة المرور"
                      : "Hide password"
                    : isAr
                      ? "إظهار كلمة المرور"
                      : "Show password"
                }
              >
                {showPass ? (isAr ? "إخفاء" : "Hide") : isAr ? "إظهار" : "Show"}
              </button>
            </label>

            <button
              type="submit"
              className={`sp-submit ${success ? "is-success" : ""}`}
              disabled={busy || success}
            >
              <span className="sp-submit-inner">
                {success
                  ? isAr
                    ? "✓ تم الدخول"
                    : "✓ Signed in"
                  : busy
                    ? isAr
                      ? "جاري التحقق..."
                      : "Verifying..."
                    : isAr
                      ? "دخول لوحة التحكم"
                      : "Enter control room"}
                {!busy && !success ? <Arrow /> : null}
              </span>
              {busy ? <span className="sp-submit-bar" aria-hidden="true" /> : null}
            </button>
          </form>

          <div className="sp-login-foot">
            <span>
              {isAr
                ? "جلسة مشفّرة · محمي بـ Row Level Security"
                : "Encrypted session · Row Level Security"}
            </span>
            <Link href={`${root}`} className="more-link">
              {isAr ? "الموقع الرئيسي" : "Back to site"}
            </Link>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
