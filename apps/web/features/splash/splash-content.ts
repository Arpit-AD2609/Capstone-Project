// Static content + tuning knobs for the PLACIVO splash animation.
// Everything the splash needs that isn't markup lives here so timings and
// copy can be adjusted in one place.

export type FeatureKey =
  | "opportunities"
  | "insights"
  | "resume"
  | "prep"
  | "dsa"
  | "interview";

export interface SplashFeature {
  key: FeatureKey;
  label: string;
  tone: "teal" | "indigo" | "violet";
  /** Desktop (lg+) anchor as a percentage of the stage box. */
  desktop: { top: string; left?: string; right?: string };
  /** Horizontal entrance offset in px (negative = slides in from the left). */
  enterX: number;
  /** Idle float duration once the card has landed. */
  floatDuration: string;
}

// Order matters: it is the stagger order and mirrors the career journey
// (opportunity -> insight -> resume -> preparation -> practice -> interview).
export const SPLASH_FEATURES: SplashFeature[] = [
  { key: "opportunities", label: "Verified Opportunities",   tone: "teal",   desktop: { top: "11%", left: "3%" },  enterX: -28, floatDuration: "5s" },
  { key: "insights",      label: "AI-Powered Insights",      tone: "indigo", desktop: { top: "40%", left: "0%" },  enterX: -28, floatDuration: "6s" },
  { key: "resume",        label: "ATS Resume Builder",       tone: "violet", desktop: { top: "69%", left: "4%" },  enterX: -28, floatDuration: "5.5s" },
  { key: "prep",          label: "Personalized Preparation", tone: "teal",   desktop: { top: "13%", right: "3%" }, enterX: 28,  floatDuration: "5.6s" },
  { key: "dsa",           label: "DSA & OA Practice",        tone: "indigo", desktop: { top: "41%", right: "0%" }, enterX: 28,  floatDuration: "6.3s" },
  { key: "interview",     label: "AI Mock Interviews",       tone: "violet", desktop: { top: "69%", right: "4%" }, enterX: 28,  floatDuration: "5s" },
];

// The subtle "journey" stepper under the tagline. Not an architecture diagram —
// just the through-line of the product, revealed left to right.
export const JOURNEY_STEPS = [
  "Opportunity",
  "Eligibility",
  "Skill Gap",
  "Resume",
  "Preparation",
  "Interview",
  "Placement",
] as const;

// Accent tints for the feature-card icons. Hard-coded (not theme tokens) so the
// three-colour brand accent reads identically in light and dark.
export const TONE_STYLES: Record<SplashFeature["tone"], { color: string; bg: string }> = {
  teal:   { color: "#0f9d8f", bg: "rgba(15,157,143,0.12)" },
  indigo: { color: "#4f46e5", bg: "rgba(79,70,229,0.12)" },
  violet: { color: "#7c3aed", bg: "rgba(124,58,237,0.12)" },
};

// Faint curved connectors drawn from each feature card toward the logo.
// viewBox is 0 0 1000 600; only rendered on lg+ where the cards are positioned.
export const FLOW_PATHS: string[] = [
  "M120 96 Q 330 120 500 270",
  "M92 268 Q 300 274 500 270",
  "M138 438 Q 330 428 500 270",
  "M880 110 Q 670 128 500 270",
  "M906 280 Q 700 282 500 270",
  "M858 440 Q 670 430 500 270",
];

// Total time the splash is on screen before it begins its fade-out, and the
// fade-out duration itself. Target: ~3.6s + 0.4s exit ≈ 4s.
export const SPLASH_TIMELINE_MS = 3600;
export const SPLASH_EXIT_MS = 400;
// prefers-reduced-motion: show a calm static frame, then leave quickly.
export const SPLASH_REDUCED_MS = 650;

export const SPLASH_SEEN_KEY = "placivo-splash-seen";
