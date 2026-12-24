"use client";
import { useEffect, useSyncExternalStore } from "react";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import {
  isOvenSoundEnabled,
  playCrisp,
  setOvenSound,
} from "@/lib/sound";

function subscribe(fn: () => void) {
  window.addEventListener("forn:sound", fn);
  return () => window.removeEventListener("forn:sound", fn);
}

export function OvenSoundToggle({
  labelOn,
  labelOff,
}: {
  labelOn: string;
  labelOff: string;
}) {
  const reduced = useReducedMotion();
  const on = useSyncExternalStore(subscribe, isOvenSoundEnabled, () => false);

  // Add subtle tactile crisp feedback on button clicks while audio is ON
  useEffect(() => {
    if (!on) return;
    function onClick(e: MouseEvent) {
      const target = e.target as Element | null;
      if (target?.closest("button:not(.sound-toggle), a.cta")) {
        playCrisp();
      }
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [on]);

  return (
    <button
      type="button"
      className="sound-toggle"
      aria-pressed={on}
      aria-label={on ? labelOn : labelOff}
      title={on ? labelOn : labelOff}
      onClick={() => setOvenSound(!on)}
    >
      <AnimatePresence mode="wait" initial={false}>
        {on ? (
          <motion.svg
            key="on"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            initial={reduced ? false : { scale: 0.7, opacity: 0 }}
            animate={reduced ? undefined : { scale: 1, opacity: 1 }}
            exit={reduced ? undefined : { scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <path d="M11 5 6 9H2v6h4l5 4V5Z" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </motion.svg>
        ) : (
          <motion.svg
            key="off"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            initial={reduced ? false : { scale: 0.7, opacity: 0 }}
            animate={reduced ? undefined : { scale: 1, opacity: 1 }}
            exit={reduced ? undefined : { scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <path d="M11 5 6 9H2v6h4l5 4V5Z" />
            <path d="m22 9-6 6M16 9l6 6" />
          </motion.svg>
        )}
      </AnimatePresence>
    </button>
  );
}
