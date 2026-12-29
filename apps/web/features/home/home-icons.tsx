// Line icons for the Home page capability grid. Same visual language as the
// app's other inline SVGs (24-box, currentColor stroke, round caps) — no icon
// library added.

import type { HomeIcon, HomeTone } from "./content";

export const TONE_STYLE: Record<HomeTone, { color: string; bg: string }> = {
  teal: { color: "#0f9d8f", bg: "rgba(15,157,143,0.12)" },
  indigo: { color: "#4f46e5", bg: "rgba(79,70,229,0.12)" },
  violet: { color: "#7c3aed", bg: "rgba(124,58,237,0.12)" },
};

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={20}
      height={20}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const ICONS: Record<HomeIcon, React.ReactNode> = {
  opportunities: (
    <Svg>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M3 12h18" />
    </Svg>
  ),
  eligibility: (
    <Svg>
      <path d="M12 3l7 3v5c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </Svg>
  ),
  "skill-gap": (
    <Svg>
      <path d="M4 20V10M10 20V4M16 20v-7" />
      <path d="M20 20V8" />
      <path d="M18 6l2-2 2 2" />
    </Svg>
  ),
  resume: (
    <Svg>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h4" />
    </Svg>
  ),
  prep: (
    <Svg>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5" />
    </Svg>
  ),
  dsa: (
    <Svg>
      <path d="M8 7l-4 5 4 5M16 7l4 5-4 5" />
    </Svg>
  ),
  cs: (
    <Svg>
      <rect x="5" y="5" width="14" height="14" rx="2" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
      <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" />
    </Svg>
  ),
  interview: (
    <Svg>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" />
    </Svg>
  ),
  readiness: (
    <Svg>
      <path d="M4 20a8 8 0 1 1 16 0" />
      <path d="M12 20l4-6" />
      <path d="M4 20h16" />
    </Svg>
  ),
  analytics: (
    <Svg>
      <path d="M4 19h16" />
      <path d="M7 16V9M12 16V5M17 16v-4" />
    </Svg>
  ),
};

export function HomeIconGlyph({ name }: { name: HomeIcon }) {
  return <>{ICONS[name]}</>;
}
