// Minimal line icons for the six splash feature cards. Same visual language as
// the app's inline SVGs (24-box, currentColor stroke, round caps/joins), so no
// icon library is added.

import type { FeatureKey } from "./splash-content";

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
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

const ICONS: Record<FeatureKey, React.ReactNode> = {
  // Verified Opportunities — briefcase
  opportunities: (
    <Svg>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M3 12h18" />
    </Svg>
  ),
  // AI-Powered Insights — bar chart + spark
  insights: (
    <Svg>
      <path d="M4 20V11M10 20V6M16 20v-4" />
      <path d="M19 3l.7 1.8L21.5 5.5 19.7 6.2 19 8l-.7-1.8L16.5 5.5l1.8-.7z" />
    </Svg>
  ),
  // ATS Resume Builder — document
  resume: (
    <Svg>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h4" />
    </Svg>
  ),
  // Personalized Preparation — target
  prep: (
    <Svg>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="0.6" fill="currentColor" />
    </Svg>
  ),
  // DSA & OA Practice — code brackets
  dsa: (
    <Svg>
      <path d="M8 7l-4 5 4 5M16 7l4 5-4 5" />
    </Svg>
  ),
  // AI Mock Interviews — microphone
  interview: (
    <Svg>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" />
    </Svg>
  ),
};

export function FeatureIcon({ name }: { name: FeatureKey }) {
  return <>{ICONS[name]}</>;
}
