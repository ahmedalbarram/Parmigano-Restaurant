"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ParmejanoLogo } from "./ParmejanoLogo";

export function PageCurtain() {
  const path = usePathname();
  const reduced = useReducedMotion();
  const prevPath = useRef(path);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduced) return;
    if (prevPath.current === path) return;
    const isMenuModal = /\/menu\/[^/]+$/.test(path) || /\/menu\/[^/]+$/.test(prevPath.current);
    prevPath.current = path;
    // Skip curtain for intercepted product modal transitions so the image fly takes center stage
    if (isMenuModal) return;

    let hideTimer = 0;
    const raf = requestAnimationFrame(() => {
      setVisible(true);
      hideTimer = window.setTimeout(() => setVisible(false), 360);
    });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hideTimer);
    };
  }, [path, reduced]);

  if (reduced) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="page-curtain"
          aria-hidden="true"
          initial={{ scaleY: 0, transformOrigin: "bottom center" }}
          animate={{ scaleY: 1, transformOrigin: "bottom center" }}
          exit={{ scaleY: 0, transformOrigin: "top center" }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="page-curtain-mark"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18 }}
          >
            <ParmejanoLogo showTagline />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
