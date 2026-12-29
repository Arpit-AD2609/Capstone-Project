// Mirrors apps/ai/app/schemas/extraction.py's ResumeExtractionResult, camelCased
// at the ai-client boundary so the rest of apps/api never sees snake_case.
export interface ResumeExtractionBasicInfo {
  fullName?: string;
  phone?: string;
  location?: string;
  college?: string;
  degree?: string;
  branch?: string;
  graduationYear?: number;
}

export interface ResumeExtractionSkill {
  name: string;
  category: string;
}

export interface ResumeExtractionProject {
  name: string;
  description?: string;
  technologies: string[];
  githubUrl?: string;
  demoUrl?: string;
  role?: string;
}

export interface ResumeExtractionExperience {
  organization: string;
  role: string;
  type: string;
  description?: string;
  technologies: string[];
}

export interface ResumeExtractionCertification {
  name: string;
  issuer: string;
  credentialId?: string;
  credentialUrl?: string;
}

export interface ResumeExtractionExternalProfile {
  platform: string;
  profileUrl: string;
  username?: string;
}

export interface ResumeExtractionPayload {
  basicInfo: ResumeExtractionBasicInfo;
  skills: ResumeExtractionSkill[];
  projects: ResumeExtractionProject[];
  experience: ResumeExtractionExperience[];
  certifications: ResumeExtractionCertification[];
  externalProfiles: ResumeExtractionExternalProfile[];
}

// Mirrors apps/ai/app/schemas/resume_generation.py's GeneratedResume,
// camelCased at the ai-client boundary. This is the ATS resume content the
// web templates render and the student prints to PDF.
export interface GeneratedResumeLink {
  label: string;
  url: string;
}

export interface GeneratedResumeHeader {
  fullName: string;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  links: GeneratedResumeLink[];
}

export interface GeneratedResumeEducationEntry {
  institution: string;
  credential?: string | null;
  location?: string | null;
  dates?: string | null;
  details: string[];
}

export interface GeneratedResumeExperienceEntry {
  organization: string;
  role: string;
  location?: string | null;
  dates?: string | null;
  bullets: string[];
}

export interface GeneratedResumeProjectEntry {
  name: string;
  techStack?: string | null;
  dates?: string | null;
  link?: string | null;
  bullets: string[];
}

export interface GeneratedResumeSkillGroup {
  category: string;
  items: string[];
}

export interface GeneratedResumeCertificationEntry {
  name: string;
  issuer?: string | null;
}

export interface GeneratedResumePayload {
  header: GeneratedResumeHeader;
  summary?: string | null;
  education: GeneratedResumeEducationEntry[];
  experience: GeneratedResumeExperienceEntry[];
  projects: GeneratedResumeProjectEntry[];
  skills: GeneratedResumeSkillGroup[];
  achievements: string[];
  certifications: GeneratedResumeCertificationEntry[];
}
