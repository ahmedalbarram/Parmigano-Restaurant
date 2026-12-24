import type { BuilderTopping } from "@/lib/builder";

/** Crisp, hand-crafted SVG topping art shared by both the tray and the live pizza canvas */
export function ToppingArt({
  id,
  baked = false,
}: {
  id: BuilderTopping;
  baked?: boolean;
}) {
  switch (id) {
    case "pepperoni":
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="15" fill={baked ? "#8d1c14" : "#b8281d"} />
          <circle cx="20" cy="20" r="13.2" fill="none" stroke={baked ? "#5c110b" : "#8e1c14"} strokeWidth="1.8" />
          <circle cx="14" cy="14" r="2.1" fill="#e6a596" opacity="0.72" />
          <circle cx="25" cy="16" r="1.6" fill="#e6a596" opacity="0.65" />
          <circle cx="18" cy="25" r="2" fill="#e6a596" opacity="0.68" />
          <circle cx="26" cy="26" r="1.3" fill="#f2c4b8" opacity="0.6" />
        </svg>
      );
    case "mushrooms":
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path
            d="M8 21C8 12.5 13 8 20 8s12 4.5 12 13c0 2-1.5 3-3.5 3H25v8c0 1.8-1.4 3-3.2 3h-3.6C16.4 35 15 33.8 15 32v-8h-3.5C9.5 24 8 23 8 21Z"
            fill={baked ? "#c4ae93" : "#e6dac6"}
            stroke="#6e533c"
            strokeWidth="1.4"
          />
          <path d="M12 20c0-5.4 3.5-8.5 8-8.5s8 3.1 8 8.5" fill={baked ? "#7c5b40" : "#9c7c60"} opacity="0.45" />
          <path d="M15.5 24h9v4h-9z" fill="#b39a7d" opacity="0.42" />
        </svg>
      );
    case "olives":
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="12.5" fill={baked ? "#1c1a1c" : "#262226"} />
          <circle cx="20" cy="20" r="5.4" fill="#d9c6a3" opacity="0.22" />
          <circle cx="20" cy="20" r="4.6" fill="#0d0a0b" opacity="0.65" />
          <path d="M12 15a9 9 0 0 1 8-5" fill="none" stroke="#6c626d" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
        </svg>
      );
    case "basil":
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path
            d="M8 31C7 17 17 7 32 7c1 15-9 25-24 24Z"
            fill={baked ? "#255029" : "#2f7a38"}
            stroke="#1b4320"
            strokeWidth="1.2"
          />
          <path d="M10 29 29 10" stroke="#76b868" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
          <path d="M16 23c1-4 4-6 7-6m-2 8c3-1 5-3 6-6" fill="none" stroke="#76b868" strokeWidth="1.1" strokeLinecap="round" opacity="0.45" />
        </svg>
      );
    case "jalapeno":
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="12.5" fill={baked ? "#346624" : "#448a2c"} stroke="#244a16" strokeWidth="1.6" />
          <circle cx="20" cy="20" r="7.5" fill={baked ? "#9bc27c" : "#c8e39e"} />
          <circle cx="17" cy="18" r="1.4" fill="#e8e2b5" />
          <circle cx="23" cy="18" r="1.4" fill="#e8e2b5" />
          <circle cx="20" cy="23.5" r="1.4" fill="#e8e2b5" />
        </svg>
      );
    case "onion":
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="13" fill="none" stroke={baked ? "#6b2358" : "#8e3175"} strokeWidth="4.2" />
          <circle cx="20" cy="20" r="8.2" fill="none" stroke="#d9a4c9" strokeWidth="2.4" opacity="0.88" />
          <circle cx="20" cy="20" r="4" fill="none" stroke="#7b2863" strokeWidth="1.5" opacity="0.7" />
        </svg>
      );
    case "chicken":
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path
            d="M8 17c1-5 7-7 13-6 7 1 12 4 12 10 0 5-4 9-11 9-8 0-15-5-14-13Z"
            fill={baked ? "#b87a3d" : "#d9a264"}
            stroke="#7d4f24"
            strokeWidth="1.4"
          />
          <path d="M12 15l12 9M17 12l11 8M11 21l7 5" stroke="#593314" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case "shrimp":
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path
            d="M27 11c-9-4-18 2-18 11 0 7 6 11 13 10 5-.7 8-4 8-8 0-3-2-5-5-5-3 0-4 2-4 3.5"
            fill="none"
            stroke={baked ? "#d95a38" : "#f07c59"}
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d="M25 11.5c-7-2.8-14 1.5-14.5 9.2"
            fill="none"
            stroke="#ffcab8"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path d="M27 10l5-3 1 5Z" fill="#c94b2b" />
        </svg>
      );
    case "corn":
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="15" cy="16" r="5" fill="#f7c839" stroke="#c98e14" strokeWidth="1" />
          <circle cx="25" cy="16" r="5" fill="#ffda54" stroke="#c98e14" strokeWidth="1" />
          <circle cx="20" cy="25" r="5.2" fill="#f5be28" stroke="#c98e14" strokeWidth="1" />
          <circle cx="14" cy="14.5" r="1.4" fill="#fff4bd" opacity="0.85" />
          <circle cx="24" cy="14.5" r="1.4" fill="#fff4bd" opacity="0.85" />
          <circle cx="19" cy="23.5" r="1.4" fill="#fff4bd" opacity="0.85" />
        </svg>
      );
    case "cherry":
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="12.5" fill={baked ? "#b32417" : "#d93425"} />
          <circle cx="20" cy="20" r="9.5" fill={baked ? "#d14132" : "#ed5c4c"} />
          <path d="M20 11v18M11 20h18" stroke="#991a10" strokeWidth="1.2" opacity="0.35" />
          <ellipse cx="16" cy="16" rx="2.8" ry="1.8" fill="#ffcdc7" opacity="0.7" />
          <ellipse cx="24" cy="24" rx="2.8" ry="1.8" fill="#ffcdc7" opacity="0.5" />
        </svg>
      );
  }
}
