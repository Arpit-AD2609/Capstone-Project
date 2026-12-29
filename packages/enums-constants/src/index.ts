// Shared enums/constants — packages/enums-constants, per ARCHITECTURE.md §15.
// These mirror the enums defined in apps/api/prisma/schema.prisma. Prisma is
// an apps/api-only dependency (apps/web never imports @prisma/client), so the
// canonical value lists live here as plain TS and are kept in sync by hand —
// documented as a cross-language/cross-package sync point, same pattern
// ARCHITECTURE.md §13 already applies to apps/ai's Pydantic enums.

export const SKILL_CATEGORIES = [
  "LANGUAGE",
  "FRAMEWORK",
  "LIBRARY",
  "DATABASE",
  "CLOUD",
  "DEVOPS",
  "AI_ML",
  "DSA",
  "CS_FUNDAMENTALS",
  "WEB",
  "MOBILE",
  "OTHER",
] as const;
export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const PROFICIENCY_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"] as const;
export type ProficiencyLevel = (typeof PROFICIENCY_LEVELS)[number];

export const EXPERIENCE_TYPES = [
  "INTERNSHIP",
  "WORK",
  "FREELANCE",
  "RESEARCH",
  "VOLUNTEERING",
  "LEADERSHIP",
] as const;
export type ExperienceType = (typeof EXPERIENCE_TYPES)[number];

export const VERIFICATION_STATUSES = [
  "UNVERIFIED",
  "PENDING_VERIFICATION",
  "VERIFIED",
  "REJECTED",
  "EXPIRED",
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const DATA_SOURCES = [
  "USER_ENTERED",
  "DOCUMENT_EXTRACTED",
  "API_IMPORTED",
  "AI_EXTRACTED",
  "ADMIN_VERIFIED",
  "EXTERNALLY_VERIFIED",
] as const;
export type DataSource = (typeof DATA_SOURCES)[number];

export const EXTERNAL_PLATFORMS = ["GITHUB", "LINKEDIN", "LEETCODE", "CODECHEF", "HACKERRANK"] as const;
export type ExternalPlatform = (typeof EXTERNAL_PLATFORMS)[number];

export const PRIOR_EDUCATION_LEVELS = ["TENTH", "TWELFTH", "DIPLOMA"] as const;
export type PriorEducationLevel = (typeof PRIOR_EDUCATION_LEVELS)[number];

export const RESUME_SOURCES = ["UPLOADED", "GENERATED"] as const;
export type ResumeSource = (typeof RESUME_SOURCES)[number];

export const RESUME_STATUSES = ["ACTIVE", "ARCHIVED"] as const;
export type ResumeStatus = (typeof RESUME_STATUSES)[number];

// RESUME-004 — the ResumeExtraction confirmation boundary, per
// ARCHITECTURE.md §11: extracted data sits PENDING until the student
// reviews it; only CONFIRMED data is ever written to talent-profile tables.
export const RESUME_EXTRACTION_STATUSES = ["PENDING", "CONFIRMED", "DISCARDED", "FAILED"] as const;
export type ResumeExtractionStatus = (typeof RESUME_EXTRACTION_STATUSES)[number];

// AIInteractionLog (owned by the `audit` module, per ARCHITECTURE.md §12.2) —
// one entry per shared/ai-client call, success or failure.
export const AI_INTERACTION_STATUSES = ["SUCCESS", "FAILURE"] as const;
export type AIInteractionStatus = (typeof AI_INTERACTION_STATUSES)[number];

export const AI_CAPABILITIES = ["RESUME_EXTRACTION", "RESUME_GENERATION"] as const;
export type AICapability = (typeof AI_CAPABILITIES)[number];

// ATS Resume Builder templates (roadmap RESUME-010) — id ↔ a print-styled
// HTML template on the web. Deterministic list so the API can validate a
// requested template without knowing how it's rendered.
export const RESUME_TEMPLATE_IDS = ["jake", "compact", "dense", "modern"] as const;
export type ResumeTemplateId = (typeof RESUME_TEMPLATE_IDS)[number];

// Job lifecycle (owned by the `jobs` module) — draft/publish/close only;
// PROJECT_SPECIFICATION.md §5.4's full Draft→Verified→Published→Closed/Expired
// lifecycle is trimmed for this pass (see schema.prisma's Job comment).
export const JOB_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

// Profile Completeness categories — order here drives display order (TALENT-015 / FR-213).
export const PROFILE_COMPLETENESS_CATEGORIES = [
  "BASIC_INFO",
  "ACADEMIC",
  "SKILLS",
  "PROJECTS",
  "EXPERIENCE",
  "EXTERNAL_PROFILES",
  "CERTIFICATIONS",
  "HACKATHONS",
  "OPEN_SOURCE",
  "RESUME",
] as const;
export type ProfileCompletenessCategory = (typeof PROFILE_COMPLETENESS_CATEGORIES)[number];
