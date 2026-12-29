// Mirrors apps/api's eligibility.routes.ts (`GET /eligibility/jobs`) response shape.
export interface JobCompany {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
}

export interface JobListing {
  id: string;
  role: string;
  description: string;
  selectionProcess: string | null;
  applicationLink: string | null;
  applicationDeadline: string | null;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
  eligibleBranches: string[];
  minCgpa: number | null;
  maxActiveBacklogs: number | null;
  minGraduationYear: number | null;
  maxGraduationYear: number | null;
  requiredSkills: string[];
  requiredCertifications: string[];
  company: JobCompany;
}

export interface EligibilityCriterion {
  label: string;
  satisfied: boolean;
  detail: string;
}

export interface JobEligibility {
  job: JobListing;
  eligibility: {
    isEligible: boolean;
    criteria: EligibilityCriterion[];
  };
  skillGap: {
    matchedSkills: string[];
    missingSkills: string[];
    missingCertifications: string[];
  };
}
