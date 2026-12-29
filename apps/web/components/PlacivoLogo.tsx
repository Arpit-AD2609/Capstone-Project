import clsx from "clsx";

// PLACIVO brand mark — the rounded "P" in the teal → indigo → violet accent,
// a graduation cap, and the growth line that also appears in the dashboard's
// WelcomeHero graphic. Pure SVG, no assets, zero domain knowledge.
//
// `capClassName` lets a caller animate the cap group (the splash passes its
// own keyframe class here).
export function PlacivoLogo({
  size = 112,
  className,
  capClassName,
}: {
  size?: number;
  className?: string;
  capClassName?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ color: "hsl(var(--foreground))", display: "block" }}
    >
      <defs>
        <linearGradient
          id="placivo-logo-p"
          x1="24"
          y1="14"
          x2="94"
          y2="110"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0FB39A" />
          <stop offset="0.5" stopColor="#4F46E5" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>

      {/* P letterform — one clean path: stem + bowl, rounded terminals */}
      <path
        d="M28 16 H56 a28 28 0 0 1 0 56 H44 V102 a8 8 0 0 1 -16 0 Z"
        fill="url(#placivo-logo-p)"
      />

      {/* growth line across the bowl */}
      <path
        d="M25 79 L41 62 L52 70 L75 45"
        stroke="#ffffff"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="41" cy="62" r="2.9" fill="#ffffff" />
      <circle cx="52" cy="70" r="2.9" fill="#ffffff" />
      <circle cx="75" cy="45" r="4.2" fill="#ffffff" />

      {/* graduation cap on the head of the P */}
      <g className={clsx("placivo-logo-cap", capClassName)}>
        <path d="M50 5 L75 15 L50 25 L25 15 Z" fill="currentColor" />
        <path
          d="M34 19 v7 c0 4.6 32 4.6 32 0 v-7 l-16 6.4 z"
          fill="currentColor"
          opacity="0.9"
        />
        <path d="M75 15 v11" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="75" cy="28" r="2.5" fill="currentColor" />
      </g>
    </svg>
  );
}
