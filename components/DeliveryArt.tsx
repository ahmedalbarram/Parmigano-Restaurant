"use client";
import { useRef, useEffect } from "react";

export function DeliveryArt() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.dataset.arrived = "true";
          observer.disconnect();
        }
      },
      { threshold: 0.32 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <svg
      className="delivery-art"
      viewBox="0 0 600 230"
      ref={ref}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="translate(6 26)">
        <path
          fill="var(--butter)"
          d="M10 126l99-36 109 36v30l-102 34-106-32Z"
        />
        <path fill="var(--paper)" d="m10 126 101-35 107 35-102 34z" />
        <path d="M116 160v30m18-21 24-8M28 142l20 6" />
        <ellipse cx="114" cy="126" rx="78" ry="23" fill="var(--tomato)" />
        <ellipse
          cx="114"
          cy="125"
          rx="66"
          ry="17"
          stroke="var(--butter)"
          strokeWidth="6"
        />
        <path
          stroke="var(--paper)"
          strokeWidth="7"
          d="M81 124l5-1m19 9h8m18-13h6m12 10h4"
        />
        <g className="lid">
          <path fill="var(--paper)" d="M10 126 111 91 114-17 12 16Z" />
          <path d="m32 93 1-26c0-34 56-52 56-13v20zM47 39l5 6m14-14v9m14-10-3 7" />
          <path
            fill="currentColor"
            stroke="none"
            d="M61 76q-16-1-11-15l5 4q8-6 4-16 13 4 9 17l7-8q3 12-14 18"
          />
        </g>
        <path d="m144 71 12-22m0 30 19-12m-45 3 2-17" />
      </g>
      <path
        className="route-ink"
        pathLength="1"
        stroke="var(--tomato)"
        d="M214 193C266 145 347 244 406 193S313 136 326 177Q339 220 457 191"
      />
      <g className="scooter">
        <g transform="translate(0 -95)">
          <circle cx="14" cy="79" r="17" fill="var(--paper)" />
          <circle cx="98" cy="79" r="17" fill="var(--paper)" />
          <path
            fill="var(--tomato)"
            d="M-12 69q4-32 35-33l13 3q13 0 10 24h21L76 17h14l5 28q-21 10-19 29h-87z"
          />
          <path d="m98 79-14-43m-6-19L64 8h-9m27 13q19-12 18 3l-11 1M-6 34h45m-26 46h3m62-18q14-20 37-5" />
          <path fill="var(--butter)" d="M-14 1h37v33h-37z" />
          <path d="M-7 23c0-17 22-17 22 0Zm-18-10h-28m22 12h-39m41 17h-20" />
        </g>
      </g>
    </svg>
  );
}
