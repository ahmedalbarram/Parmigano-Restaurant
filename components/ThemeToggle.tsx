"use client";
import { useSyncExternalStore } from "react";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const THEME_KEY = "forn.theme.v1";

type Theme = "light" | "dark";

function readTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribe(fn: () => void) {
  window.addEventListener("forn:theme", fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener("forn:theme", fn);
    window.removeEventListener("storage", fn);
  };
}

function toggleTheme() {
  const next: Theme = readTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new Event("forn:theme"));
}

export function ThemeToggle({ label }: { label: string }) {
  const reduced = useReducedMotion();
  const theme = useSyncExternalStore<Theme>(
    subscribe,
    readTheme,
    () => "light",
  );
  const dark = theme === "dark";

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      aria-pressed={dark}
      title={label}
      onClick={toggleTheme}
    >
      <AnimatePresence mode="wait" initial={false}>
        {dark ? (
          <motion.svg
            key="sun"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            initial={reduced ? false : { rotate: -45, scale: 0.65, opacity: 0 }}
            animate={reduced ? undefined : { rotate: 0, scale: 1, opacity: 1 }}
            exit={reduced ? undefined : { rotate: 45, scale: 0.65, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </motion.svg>
        ) : (
          <motion.svg
            key="moon"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            initial={reduced ? false : { rotate: 45, scale: 0.65, opacity: 0 }}
            animate={reduced ? undefined : { rotate: 0, scale: 1, opacity: 1 }}
            exit={reduced ? undefined : { rotate: -45, scale: 0.65, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
          </motion.svg>
        )}
      </AnimatePresence>
    </button>
  );
}
