export function Oven() {
  return (
    <svg
      className="oven"
      viewBox="0 0 68 60"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        pathLength="1"
        className="arch"
        d="M5 51V33a29 29 0 0 1 58 0v18H5Z"
      />
      <path d="M14 51V33a20 20 0 0 1 40 0v18M2 57h64M34 4v9M19 8l5 8M49 8l-5 8M8 20l8 4m44-4-8 4M5 34h9m40 0h9" />
      <path
        fill="currentColor"
        stroke="none"
        d="M32 47C21 45 19 35 24 29q0 5 4 6c-2-7 7-10 4-17 8 4 9 13 8 15q3-2 3-5c6 9 2 18-7 19 3-4 1-8-2-11 1 5-5 6-2 11Z"
      />
    </svg>
  );
}

export function Arrow() {
  return (
    <svg
      className="arrow"
      aria-hidden="true"
      viewBox="0 0 28 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12h22m-9-9 9 9-9 9" />
    </svg>
  );
}

export function Pin() {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
    >
      <path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.8" />
    </svg>
  );
}

export function Rays() {
  return (
    <svg
      className="rays"
      aria-hidden="true"
      viewBox="0 0 52 54"
      fill="currentColor"
    >
      <path d="M6 34Q-3 1 5 2t4 31q-1 4-3 1m12 4Q35-1 39 8q2 5-18 32-4 3-3-2m6 10q30-16 27-7-1 4-26 11-4-1-1-4" />
    </svg>
  );
}

export function Stamp({ city, latin }: { city: string; latin: string }) {
  return (
    <div className="stamp" aria-hidden="true">
      <svg
        viewBox="0 0 220 142"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
      >
        <defs>
          <path id="postal" d="M105 90a48 48 0 0 0 90 0" />
        </defs>
        {[0, 11, 22, 33].map((y) => (
          <path
            key={y}
            transform={`translate(0 ${y})`}
            d="M2 48c31 17 52-16 82 1"
          />
        ))}
        <circle cx="150" cy="71" r="66" />
        <circle cx="150" cy="71" r="60" strokeWidth="1.3" />
        <path d="M106 55h88m-88 32h88" strokeWidth="1.7" />
        <g
          fill="currentColor"
          stroke="none"
          textAnchor="middle"
          direction="ltr"
        >
          <text
            x="150"
            y="46"
            fontSize="20"
            fontFamily="Alexandria"
            fontWeight="800"
          >
            {city}
          </text>
          <text
            fontSize="15"
            letterSpacing="2"
            fontWeight="800"
            fontFamily="Archivo,Arial"
          >
            <textPath href="#postal" startOffset="50%">
              {latin}
            </textPath>
          </text>
          <path d="M148 83c-9-1-12-10-8-16q0 4 4 5c-1-5 6-9 4-14 7 3 7 10 7 12 2-1 3-5 3-5 5 9 2 17-6 18q3-5-2-9 0 3-2 5z" />
          {[115, 185].map((x) => (
            <path
              key={x}
              transform={`translate(${x} 71)`}
              d="M0-8 2-2 8 0 2 2 0 8-2 2-8 0-2-2Z"
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
