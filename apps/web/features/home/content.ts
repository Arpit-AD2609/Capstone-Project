// Static content for the public Home / landing page. Everything here reflects
// PLACIVO's documented product vision (agents/PROJECT_OVERVIEW.md §2, §7, §39)
// — no invented features, numbers, or claims.

export type HomeIcon =
  | "opportunities"
  | "eligibility"
  | "skill-gap"
  | "resume"
  | "prep"
  | "dsa"
  | "cs"
  | "interview"
  | "readiness"
  | "analytics";

export type HomeTone = "teal" | "indigo" | "violet";

export interface Capability {
  icon: HomeIcon;
  tone: HomeTone;
  title: string;
  description: string;
}

// The "central idea" of PLACIVO — opportunity through to analytics.
export const JOURNEY_STEPS: string[] = [
  "Opportunity",
  "Job Description",
  "Eligibility",
  "Skill Gap",
  "ATS Resume",
  "Preparation",
  "DSA / OA",
  "CS Fundamentals",
  "Mock Interview",
  "Readiness",
  "Application",
  "Analytics",
];

export const CAPABILITIES: Capability[] = [
  {
    icon: "opportunities",
    tone: "teal",
    title: "Verified Opportunities",
    description:
      "Official company drives, published by your T&P cell — instead of scattered notices, emails and WhatsApp forwards.",
  },
  {
    icon: "eligibility",
    tone: "indigo",
    title: "Explainable Eligibility",
    description:
      "Deterministic checks on branch, CGPA, backlogs and graduation year — with the reason shown for every requirement.",
  },
  {
    icon: "skill-gap",
    tone: "violet",
    title: "Skill Gap Analysis",
    description:
      "See which of a job's skills you already match, which are missing, and where to focus next.",
  },
  {
    icon: "resume",
    tone: "teal",
    title: "ATS Resume Builder",
    description:
      "A job-specific, ATS-friendly resume built from your real profile. AI phrases it — it never invents facts about you.",
  },
  {
    icon: "prep",
    tone: "indigo",
    title: "Personalized Preparation",
    description:
      "A roadmap shaped by the job's requirements and your own gaps, not a generic checklist.",
  },
  {
    icon: "dsa",
    tone: "violet",
    title: "DSA & OA Practice",
    description:
      "Coding and online-assessment practice, with your progress tracked over time.",
  },
  {
    icon: "cs",
    tone: "teal",
    title: "CS Fundamentals",
    description: "Topic-wise practice for Operating Systems, DBMS, Computer Networks and OOP.",
  },
  {
    icon: "interview",
    tone: "indigo",
    title: "AI Mock Interviews",
    description:
      "Job-specific technical and behavioural rounds with rubric-based feedback on strengths and gaps.",
  },
  {
    icon: "readiness",
    tone: "violet",
    title: "Placement Readiness",
    description:
      "An advisory readiness signal drawn from your skills, DSA, fundamentals, resume and interview practice.",
  },
  {
    icon: "analytics",
    tone: "teal",
    title: "Placement Analytics",
    description:
      "Track your placement activity and readiness trend — and, for the T&P cell, skill-demand across the cohort.",
  },
];

export const STUDENT_POINTS: string[] = [
  "One place for every verified campus opportunity",
  "Know whether you're eligible — and exactly why",
  "A resume tuned to each job description",
  "Preparation that follows the job, not a generic list",
  "Mock interviews with structured, rubric-based feedback",
];

export const TP_POINTS: string[] = [
  "Publish companies and jobs with clear eligibility criteria",
  "Verified opportunities reach every eligible student at once",
  "Deterministic eligibility, with admin override authority",
  "Monitor applications, drives and student readiness",
  "Skill-demand and placement-trend analytics",
];

// Only link to areas that actually exist in the app today.
export const PRIMARY_CTA = { href: "/dashboard", label: "Open your dashboard" };
export const SECONDARY_CTA = { href: "/jobs", label: "Browse job alerts" };
