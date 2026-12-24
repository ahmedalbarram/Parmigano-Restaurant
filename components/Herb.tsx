"use client";
import { useEffect, useRef } from "react";

export function Herb() {
  const herb = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = herb.current;
    const area = svg?.closest("section");
    if (!svg || !area) return;
    const media = matchMedia(
      "(pointer:fine) and (min-width:760px) and (prefers-reduced-motion:no-preference)",
    );
    const reset = () => {
      svg.style.translate = "";
    };
    const move = (event: PointerEvent) => {
      if (!media.matches) return;
      const bounds = area.getBoundingClientRect();
      svg.style.translate = `${(event.clientX / bounds.width - 0.5) * 10}px ${((event.clientY - bounds.top) / bounds.height - 0.5) * 10}px`;
    };
    media.addEventListener("change", reset);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", reset);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", reset);
      media.removeEventListener("change", reset);
    };
  }, []);
  return (
    <svg
      ref={herb}
      aria-hidden="true"
      className="herb"
      viewBox="0 0 106 88"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 82q32-18 58-50M43 54C22 24 66 16 77 4c-6 15 11 50-34 50ZM21 72Q0 64 12 26q22 23 9 46ZM31 64c17-14 47-13 70 6-27 1-41 26-70-6Z" />
      <path d="M32 64q22 1 48 1M21 71l-5-28m37 21 7-5m1 7 8 5m-14-29 1-11m3 6 10-3M47 51l16-5" />
    </svg>
  );
}
