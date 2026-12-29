import type { Company } from "../companies/types";

// Mirrors apps/api/prisma/schema.prisma's JobStatus enum — trimmed from the
// full spec lifecycle (see schema.prisma's Job comment for why).
export type JobStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

// Mirrors apps/api/prisma/schema.prisma's Job model.
export interface Job {
  id: string;
  companyId: string;
  company: Company;
  role: string;
  description: string;
  selectionProcess: string | null;
  applicationLink: string | null;
  status: JobStatus;
  applicationDeadline: string | null;
  publishedAt: string | null;
  eligibleBranches: string[];
  minCgpa: number | null;
  maxActiveBacklogs: number | null;
  minGraduationYear: number | null;
  maxGraduationYear: number | null;
  requiredSkills: string[];
  requiredCertifications: string[];
  createdAt: string;
  updatedAt: string;
}

export interface JobFormInput {
  companyId: string;
  role: string;
  description: string;
  selectionProcess?: string;
  applicationLink?: string;
  applicationDeadline?: string;
  eligibleBranches: string[];
  minCgpa?: number;
  maxActiveBacklogs?: number;
  minGraduationYear?: number;
  maxGraduationYear?: number;
  requiredSkills: string[];
  requiredCertifications: string[];
}
