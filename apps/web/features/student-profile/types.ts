// Hand-declared DTOs mirroring apps/api/prisma/schema.prisma. These should
// eventually move into packages/contracts (scaffolded in ARCHITECTURE.md §15
// but not populated with real content this pass) so web and api share one
// definition instead of two hand-kept-in-sync copies — flagged as a known
// gap in the implementation report, not an oversight.
import type {
  SkillCategory,
  ProficiencyLevel,
  ExperienceType,
  VerificationStatus,
  DataSource,
  ExternalPlatform,
  PriorEducationLevel,
  ResumeSource,
  ResumeStatus,
  ResumeExtractionStatus,
  ProfileCompletenessCategory,
} from "@placivo/enums-constants";

export interface StudentProfile {
  id: string;
  email: string;
  fullName: string;
  bio: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  location: string | null;
  photoUrl: string | null;
  photoStorageKey: string | null;
  college: string | null;
  degree: string | null;
  branch: string | null;
  graduationYear: number | null;
  currentCgpa: number | null;
  activeBacklogs: number;
}

export interface SemesterRecord {
  id: string;
  semester: number;
  sgpa: number | null;
  cgpa: number | null;
  backlogCount: number;
  notes: string | null;
}

export interface PriorEducation {
  id: string;
  level: PriorEducationLevel;
  institute: string | null;
  board: string | null;
  percentage: number | null;
  yearOfPassing: number | null;
}

export interface AcademicHistory {
  semesters: SemesterRecord[];
  priorEducation: PriorEducation[];
}

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: ProficiencyLevel;
  experienceMonths: number | null;
  source: DataSource;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  problemSolved: string | null;
  technologies: string[];
  githubUrl: string | null;
  demoUrl: string | null;
  role: string | null;
  projectType: string | null;
  achievement: string | null;
  startDate: string | null;
  endDate: string | null;
  hackathonId: string | null;
}

export interface Experience {
  id: string;
  type: ExperienceType;
  organization: string;
  role: string;
  description: string | null;
  technologies: string[];
  startDate: string | null;
  endDate: string | null;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string | null;
  expiryDate: string | null;
  credentialId: string | null;
  credentialUrl: string | null;
  fileStorageKey: string | null;
  associatedSkills: string[];
  verificationStatus: VerificationStatus;
}

export interface Hackathon {
  id: string;
  name: string;
  organizer: string | null;
  eventDate: string | null;
  position: string | null;
  teamName: string | null;
  projectName: string | null;
  technologies: string[];
  certificateStorageKey: string | null;
  githubUrl: string | null;
  demoUrl: string | null;
  achievement: string | null;
  verificationStatus: VerificationStatus;
}

export interface OpenSourceContribution {
  id: string;
  repository: string;
  organization: string | null;
  contributionType: string | null;
  prLink: string | null;
  issueLink: string | null;
  description: string | null;
  role: string | null;
  contributionDate: string | null;
  evidenceStorageKey: string | null;
  source: DataSource;
}

// Mirrors apps/api's GithubStatistics (external-profiles/adapters/github.adapter.ts).
export interface GithubStatistics {
  avatarUrl: string | null;
  bio: string | null;
  publicRepos: number;
  followers: number;
  topRepos: {
    name: string;
    description: string | null;
    url: string;
    language: string | null;
    stars: number;
    forks: number;
  }[];
  contributions: {
    total: number;
    calendar: { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[];
  };
}

// Mirrors apps/api's LeetcodeStatistics (external-profiles/adapters/leetcode.adapter.ts).
export interface LeetcodeStatistics {
  ranking: number | null;
  totalSolved: number;
  totalQuestions: number;
  easy: { solved: number; total: number };
  medium: { solved: number; total: number };
  hard: { solved: number; total: number };
  consistency: {
    totalSubmissions: number;
    activeDays: number;
    currentStreak: number;
    longestStreak: number;
    calendar: { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[];
  };
}

export interface ExternalPlatformProfile {
  id: string;
  platform: ExternalPlatform;
  username: string | null;
  profileUrl: string;
  statistics: GithubStatistics | LeetcodeStatistics | Record<string, unknown> | null;
  lastSyncedAt: string | null;
  verificationStatus: VerificationStatus;
  source: DataSource;
}

export interface ResumeVersion {
  id: string;
  source: ResumeSource;
  filename: string;
  fileType: string | null;
  fileSizeBytes: number | null;
  version: number;
  status: ResumeStatus;
  templateId: string | null;
  createdAt: string;
  extraction: { status: ResumeExtractionStatus } | null;
}

// --- ATS Resume Builder (RESUME-009/010) ------------------------------------

export type ResumeTemplateId = "jake" | "compact" | "dense" | "modern";

// Mirrors apps/api/src/shared/ai-client/types.ts's GeneratedResumePayload.
export interface GeneratedResume {
  header: {
    fullName: string;
    email?: string | null;
    phone?: string | null;
    location?: string | null;
    links: { label: string; url: string }[];
  };
  summary?: string | null;
  education: {
    institution: string;
    credential?: string | null;
    location?: string | null;
    dates?: string | null;
    details: string[];
  }[];
  experience: {
    organization: string;
    role: string;
    location?: string | null;
    dates?: string | null;
    bullets: string[];
  }[];
  projects: {
    name: string;
    techStack?: string | null;
    dates?: string | null;
    link?: string | null;
    bullets: string[];
  }[];
  skills: { category: string; items: string[] }[];
  achievements: string[];
  certifications: { name: string; issuer?: string | null }[];
}

export interface GeneratedResumeMeta {
  id: string;
  version: number;
  templateId: ResumeTemplateId | null;
  filename: string;
  content: GeneratedResume;
  createdAt: string;
}

// Mirrors apps/api/src/shared/ai-client/types.ts's ResumeExtractionPayload —
// what the AI found, before the student has reviewed/edited any of it.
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

export interface ResumeExtraction {
  id: string;
  status: ResumeExtractionStatus;
  extractedData: {
    basicInfo: ResumeExtractionBasicInfo;
    skills: ResumeExtractionSkill[];
    projects: ResumeExtractionProject[];
    experience: ResumeExtractionExperience[];
    certifications: ResumeExtractionCertification[];
    externalProfiles: ResumeExtractionExternalProfile[];
  };
  failureReason: string | null;
}

// The student's reviewed/edited version, sent to the confirm endpoint.
export interface ConfirmResumeExtractionPayload {
  basicInfo?: Partial<StudentProfile>;
  skills: CreateSkillInput[];
  projects: Partial<Project>[];
  experience: Partial<Experience>[];
  certifications: Partial<Certification>[];
  externalProfiles: { platform: ExternalPlatform; username?: string; profileUrl: string }[];
}

type CreateSkillInput = Pick<Skill, "name" | "category" | "proficiency">;

export interface CompletenessBreakdownItem {
  category: ProfileCompletenessCategory;
  percentage: number;
  pointsEarned: number;
}

export interface Completeness {
  overallPercentage: number;
  breakdown: CompletenessBreakdownItem[];
}

// Single source of truth for how a completeness category is labeled and
// where it's edited — shared by the profile overview checklist, the
// dashboard's new-user checklist, and the onboarding completion step so
// they can't drift into three different label sets.
export const PROFILE_COMPLETENESS_CATEGORY_META: Record<
  ProfileCompletenessCategory,
  { label: string; href: string; optional?: boolean }
> = {
  BASIC_INFO: { label: "Basic Information", href: "/profile" },
  ACADEMIC: { label: "Academic Profile", href: "/profile/academic" },
  SKILLS: { label: "Skills", href: "/profile/skills" },
  PROJECTS: { label: "Projects", href: "/profile/projects" },
  EXPERIENCE: { label: "Experience", href: "/profile/experience" },
  EXTERNAL_PROFILES: { label: "External Profiles", href: "/profile/external-profiles" },
  CERTIFICATIONS: { label: "Certifications", href: "/profile/certifications" },
  HACKATHONS: { label: "Hackathons", href: "/profile/hackathons" },
  // Doesn't count toward completeness — see completeness.service.ts.
  OPEN_SOURCE: { label: "Open Source", href: "/profile/open-source", optional: true },
  RESUME: { label: "Resume", href: "/profile/resumes" },
};

export interface DashboardSummary {
  profile: Pick<
    StudentProfile,
    "fullName" | "photoUrl" | "photoStorageKey" | "bio" | "branch" | "college" | "graduationYear"
  >;
  completeness: Completeness;
  academic: {
    currentCgpa: number | null;
    activeBacklogs: number;
    semesterCount: number;
    latestSemester: SemesterRecord | null;
    trend: { semester: number; cgpa: number | null; sgpa: number | null }[];
  };
  skills: { total: number; top: Skill[]; byCategory: Record<string, number> };
  projects: { total: number; recent: Project[] };
  experience: { total: number };
  certifications: { total: number; verified: number; recent: Certification[] };
  hackathons: { total: number; recent: Hackathon[] };
  openSource: { total: number; recent: OpenSourceContribution[] };
  externalProfiles: ExternalPlatformProfile[];
  resumes: { total: number; current: ResumeVersion | null; versions: ResumeVersion[] };
}
