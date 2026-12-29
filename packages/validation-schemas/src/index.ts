import { z } from "zod";
import {
  SKILL_CATEGORIES,
  PROFICIENCY_LEVELS,
  EXPERIENCE_TYPES,
  EXTERNAL_PLATFORMS,
  PRIOR_EDUCATION_LEVELS,
  RESUME_TEMPLATE_IDS,
} from "@placivo/enums-constants";

// Single source of truth for request-shape validation — used by apps/api's
// validate.middleware (server-side, authoritative) and reusable as-is by
// apps/web's forms (client-side, same rules) per ARCHITECTURE.md §15.
//
// CGPA scale: PROJECT_SPECIFICATION.md's example data (Appendix A.3: CGPA
// 8.55, requirement >= 7.5) implies a 0-10 scale. Not stated explicitly in
// the spec — treated as an [ASSUMPTION] here; institutions on a 4.0 scale
// would need this bound revisited.

const cgpa = z.number().min(0).max(10);
const percentage = z.number().min(0).max(100);
const nonEmpty = z.string().trim().min(1, "Required");
const optionalUrl = z.string().trim().url("Must be a valid URL").optional().or(z.literal(""));

export const updateStudentProfileSchema = z.object({
  fullName: nonEmpty.max(200).optional(),
  bio: z.string().trim().max(300).optional(),
  phone: z.string().trim().max(20).optional(),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.string().trim().max(50).optional(),
  location: z.string().trim().max(200).optional(),
  photoUrl: optionalUrl,
  college: z.string().trim().max(200).optional(),
  degree: z.string().trim().max(200).optional(),
  branch: z.string().trim().max(200).optional(),
  graduationYear: z.number().int().min(1950).max(2100).optional(),
});
export type UpdateStudentProfileInput = z.infer<typeof updateStudentProfileSchema>;

export const upsertSemesterRecordSchema = z.object({
  semester: z.number().int().min(1).max(12),
  sgpa: cgpa.optional(),
  cgpa: cgpa.optional(),
  backlogCount: z.number().int().min(0).max(50).default(0),
  notes: z.string().trim().max(500).optional(),
});
export type UpsertSemesterRecordInput = z.infer<typeof upsertSemesterRecordSchema>;

export const upsertPriorEducationSchema = z.object({
  level: z.enum(PRIOR_EDUCATION_LEVELS),
  institute: z.string().trim().max(200).optional(),
  board: z.string().trim().max(200).optional(),
  percentage: percentage.optional(),
  yearOfPassing: z.number().int().min(1950).max(2100).optional(),
});
export type UpsertPriorEducationInput = z.infer<typeof upsertPriorEducationSchema>;

export const createSkillSchema = z.object({
  name: nonEmpty.max(100),
  category: z.enum(SKILL_CATEGORIES),
  proficiency: z.enum(PROFICIENCY_LEVELS).default("BEGINNER"),
  experienceMonths: z.number().int().min(0).max(600).optional(),
});
export type CreateSkillInput = z.infer<typeof createSkillSchema>;
export const updateSkillSchema = createSkillSchema.partial();

export const createProjectSchema = z.object({
  name: nonEmpty.max(200),
  description: z.string().trim().max(2000).optional(),
  problemSolved: z.string().trim().max(1000).optional(),
  technologies: z.array(z.string().trim().max(50)).max(30).default([]),
  githubUrl: optionalUrl,
  demoUrl: optionalUrl,
  role: z.string().trim().max(100).optional(),
  projectType: z.string().trim().max(100).optional(),
  achievement: z.string().trim().max(500).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  hackathonId: z.string().cuid().optional().nullable(),
});
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export const updateProjectSchema = createProjectSchema.partial();

export const createExperienceSchema = z.object({
  type: z.enum(EXPERIENCE_TYPES),
  organization: nonEmpty.max(200),
  role: nonEmpty.max(200),
  description: z.string().trim().max(2000).optional(),
  technologies: z.array(z.string().trim().max(50)).max(30).default([]),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});
export type CreateExperienceInput = z.infer<typeof createExperienceSchema>;
export const updateExperienceSchema = createExperienceSchema.partial();

export const createCertificationSchema = z.object({
  name: nonEmpty.max(200),
  issuer: nonEmpty.max(200),
  issueDate: z.coerce.date().optional(),
  expiryDate: z.coerce.date().optional(),
  credentialId: z.string().trim().max(200).optional(),
  credentialUrl: optionalUrl,
  associatedSkills: z.array(z.string().trim().max(50)).max(30).default([]),
});
export type CreateCertificationInput = z.infer<typeof createCertificationSchema>;
export const updateCertificationSchema = createCertificationSchema.partial();

export const createHackathonSchema = z.object({
  name: nonEmpty.max(200),
  organizer: z.string().trim().max(200).optional(),
  eventDate: z.coerce.date().optional(),
  position: z.string().trim().max(100).optional(),
  teamName: z.string().trim().max(200).optional(),
  projectName: z.string().trim().max(200).optional(),
  technologies: z.array(z.string().trim().max(50)).max(30).default([]),
  githubUrl: optionalUrl,
  demoUrl: optionalUrl,
  achievement: z.string().trim().max(500).optional(),
});
export type CreateHackathonInput = z.infer<typeof createHackathonSchema>;
export const updateHackathonSchema = createHackathonSchema.partial();

export const createOpenSourceSchema = z.object({
  repository: nonEmpty.max(300),
  organization: z.string().trim().max(200).optional(),
  contributionType: z.string().trim().max(100).optional(),
  prLink: optionalUrl,
  issueLink: optionalUrl,
  description: z.string().trim().max(1000).optional(),
  role: z.string().trim().max(100).optional(),
  contributionDate: z.coerce.date().optional(),
});
export type CreateOpenSourceInput = z.infer<typeof createOpenSourceSchema>;
export const updateOpenSourceSchema = createOpenSourceSchema.partial();

export const createExternalProfileSchema = z.object({
  platform: z.enum(EXTERNAL_PLATFORMS),
  username: z.string().trim().max(100).optional(),
  profileUrl: z.string().trim().url("Must be a valid URL"),
});
export type CreateExternalProfileInput = z.infer<typeof createExternalProfileSchema>;
export const updateExternalProfileSchema = createExternalProfileSchema.partial();

// RESUME-006 — the reviewed/edited shape a student confirms after seeing
// RESUME-003's AI extraction (RESUME-005's review UI). Each array is exactly
// what the student chose to keep, already edited if they changed anything —
// resumes.service writes each item through its owning submodule's service
// interface, never a direct table write, per ARCHITECTURE.md §6.3/§11.
export const confirmResumeExtractionSchema = z.object({
  basicInfo: updateStudentProfileSchema.optional(),
  skills: z.array(createSkillSchema).max(100).default([]),
  projects: z.array(createProjectSchema).max(50).default([]),
  experience: z.array(createExperienceSchema).max(50).default([]),
  certifications: z.array(createCertificationSchema).max(50).default([]),
  externalProfiles: z.array(createExternalProfileSchema).max(10).default([]),
});
export type ConfirmResumeExtractionInput = z.infer<typeof confirmResumeExtractionSchema>;

// ATS Resume Builder (roadmap RESUME-009/010). Generation reads the whole
// Talent Profile server-side — the only knob the client sends is which
// template to render.
export const generateResumeSchema = z.object({
  templateId: z.enum(RESUME_TEMPLATE_IDS).default("jake"),
});
export type GenerateResumeInput = z.infer<typeof generateResumeSchema>;

export const setResumeTemplateSchema = z.object({
  templateId: z.enum(RESUME_TEMPLATE_IDS),
});
export type SetResumeTemplateInput = z.infer<typeof setResumeTemplateSchema>;

// --- T&P Admin foundational slice: Company + Job -----------------------

export const createCompanySchema = z.object({
  name: nonEmpty.max(200),
  industry: z.string().trim().max(100).optional(),
  description: z.string().trim().max(2000).optional(),
  website: optionalUrl,
  logoUrl: optionalUrl,
  hrContactName: z.string().trim().max(200).optional(),
  hrContactEmail: z.string().trim().email("Must be a valid email").optional().or(z.literal("")),
  hrContactPhone: z.string().trim().max(20).optional(),
});
export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export const updateCompanySchema = createCompanySchema.partial();
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;

// Eligibility criteria here are deterministic Job *inputs* only — the rule
// engine that evaluates a student against them (EligibilityResult) is a
// separate, later module, per CLAUDE.md §5 / schema.prisma's Job comment.
export const createJobSchema = z.object({
  companyId: z.string().cuid(),
  role: nonEmpty.max(200),
  description: nonEmpty.max(10000),
  selectionProcess: z.string().trim().max(2000).optional(),
  applicationLink: optionalUrl,
  applicationDeadline: z.coerce.date().optional(),

  eligibleBranches: z.array(z.string().trim().max(100)).max(50).default([]),
  minCgpa: cgpa.optional(),
  maxActiveBacklogs: z.number().int().min(0).max(50).optional(),
  minGraduationYear: z.number().int().min(1950).max(2100).optional(),
  maxGraduationYear: z.number().int().min(1950).max(2100).optional(),
  requiredSkills: z.array(z.string().trim().max(50)).max(50).default([]),
  requiredCertifications: z.array(z.string().trim().max(100)).max(50).default([]),
});
export type CreateJobInput = z.infer<typeof createJobSchema>;
export const updateJobSchema = createJobSchema.partial();
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
