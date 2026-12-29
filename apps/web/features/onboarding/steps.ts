// Step keys for the resume-first onboarding wizard (OnboardingFlow.tsx).
// A branchable state machine, not a flat index — see OnboardingFlow.tsx for
// why (skips from "welcome" and failed extractions both jump straight to
// "skills", so a plain step count/position doesn't hold across all paths).
export type OnboardingStepKey =
  | "welcome"
  | "processing"
  | "review"
  | "transition"
  | "skills"
  | "links"
  | "academic"
  | "completion";

export const STEP_TITLES: Record<OnboardingStepKey, string> = {
  welcome: "Welcome",
  processing: "Reading your resume",
  review: "Review your profile",
  transition: "Let's make your profile stronger",
  skills: "Skills",
  links: "External links",
  academic: "Academic details",
  completion: "Profile completion",
};
