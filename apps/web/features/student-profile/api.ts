import { apiClient } from "@/lib/api-client";
import type {
  AcademicHistory,
  Certification,
  Completeness,
  ConfirmResumeExtractionPayload,
  Experience,
  ExternalPlatformProfile,
  GeneratedResumeMeta,
  Hackathon,
  OpenSourceContribution,
  ResumeTemplateId,
  PriorEducation,
  Project,
  ResumeExtraction,
  ResumeVersion,
  SemesterRecord,
  Skill,
  StudentProfile,
} from "./types";

// Every function here is a thin wrapper over one apps/api endpoint from
// PROJECT_SPECIFICATION.md §9 / ARCHITECTURE.md §9's /profile/* domain — the
// query/mutation hooks in this feature call these, never `fetch` directly.

export const profileApi = {
  getMe: () => apiClient.get<StudentProfile>("/profile/me"),
  updateMe: (data: Partial<StudentProfile>) => apiClient.put<StudentProfile>("/profile/me", data),

  // PROFILE-002 uploaded avatar. `photoSrc` is the served-bytes URL used in
  // <img src>; `updatedAt` is appended as a cache-buster after a new upload.
  photoSrc: (cacheKey?: string | number) =>
    apiClient.downloadUrl(`/profile/me/photo${cacheKey ? `?v=${encodeURIComponent(String(cacheKey))}` : ""}`),
  uploadPhoto: (file: File) => apiClient.upload<StudentProfile>("/profile/me/photo", file),
  removePhoto: () => apiClient.delete<StudentProfile>("/profile/me/photo"),

  getAcademic: () => apiClient.get<AcademicHistory>("/profile/academic"),
  upsertSemester: (data: Partial<SemesterRecord> & { semester: number }) =>
    apiClient.put<SemesterRecord>("/profile/academic/semesters", data),
  deleteSemester: (id: string) => apiClient.delete<void>(`/profile/academic/semesters/${id}`),
  upsertPriorEducation: (data: Partial<PriorEducation> & { level: string }) =>
    apiClient.put<PriorEducation>("/profile/academic/prior-education", data),
  deletePriorEducation: (id: string) => apiClient.delete<void>(`/profile/academic/prior-education/${id}`),

  listSkills: () => apiClient.get<Skill[]>("/profile/skills"),
  createSkill: (data: Partial<Skill>) => apiClient.post<Skill>("/profile/skills", data),
  updateSkill: (id: string, data: Partial<Skill>) => apiClient.put<Skill>(`/profile/skills/${id}`, data),
  deleteSkill: (id: string) => apiClient.delete<void>(`/profile/skills/${id}`),

  listProjects: () => apiClient.get<Project[]>("/profile/projects"),
  createProject: (data: Partial<Project>) => apiClient.post<Project>("/profile/projects", data),
  updateProject: (id: string, data: Partial<Project>) => apiClient.put<Project>(`/profile/projects/${id}`, data),
  deleteProject: (id: string) => apiClient.delete<void>(`/profile/projects/${id}`),

  listExperience: () => apiClient.get<Experience[]>("/profile/experience"),
  createExperience: (data: Partial<Experience>) => apiClient.post<Experience>("/profile/experience", data),
  updateExperience: (id: string, data: Partial<Experience>) =>
    apiClient.put<Experience>(`/profile/experience/${id}`, data),
  deleteExperience: (id: string) => apiClient.delete<void>(`/profile/experience/${id}`),

  listCertifications: () => apiClient.get<Certification[]>("/profile/certifications"),
  createCertification: (data: Partial<Certification>) =>
    apiClient.post<Certification>("/profile/certifications", data),
  updateCertification: (id: string, data: Partial<Certification>) =>
    apiClient.put<Certification>(`/profile/certifications/${id}`, data),
  deleteCertification: (id: string) => apiClient.delete<void>(`/profile/certifications/${id}`),
  uploadCertificationFile: (id: string, file: File) =>
    apiClient.upload<Certification>(`/profile/certifications/${id}/file`, file),

  listHackathons: () => apiClient.get<Hackathon[]>("/profile/hackathons"),
  createHackathon: (data: Partial<Hackathon>) => apiClient.post<Hackathon>("/profile/hackathons", data),
  updateHackathon: (id: string, data: Partial<Hackathon>) =>
    apiClient.put<Hackathon>(`/profile/hackathons/${id}`, data),
  deleteHackathon: (id: string) => apiClient.delete<void>(`/profile/hackathons/${id}`),
  uploadHackathonCertificate: (id: string, file: File) =>
    apiClient.upload<Hackathon>(`/profile/hackathons/${id}/certificate`, file),

  listOpenSource: () => apiClient.get<OpenSourceContribution[]>("/profile/open-source"),
  createOpenSource: (data: Partial<OpenSourceContribution>) =>
    apiClient.post<OpenSourceContribution>("/profile/open-source", data),
  updateOpenSource: (id: string, data: Partial<OpenSourceContribution>) =>
    apiClient.put<OpenSourceContribution>(`/profile/open-source/${id}`, data),
  deleteOpenSource: (id: string) => apiClient.delete<void>(`/profile/open-source/${id}`),
  uploadOpenSourceEvidence: (id: string, file: File) =>
    apiClient.upload<OpenSourceContribution>(`/profile/open-source/${id}/evidence`, file),

  listExternalProfiles: () => apiClient.get<ExternalPlatformProfile[]>("/profile/external-platforms"),
  connectExternalProfile: (platform: string, data: { username?: string; profileUrl: string }) =>
    apiClient.put<ExternalPlatformProfile>(`/profile/external-platforms/${platform}`, data),
  disconnectExternalProfile: (platform: string) =>
    apiClient.delete<void>(`/profile/external-platforms/${platform}`),
  syncExternalProfile: (platform: string) =>
    apiClient.post<ExternalPlatformProfile>(`/profile/external-platforms/${platform}/sync`),

  listResumes: () => apiClient.get<ResumeVersion[]>("/profile/resumes"),
  uploadResume: (file: File) => apiClient.upload<ResumeVersion>("/profile/resumes", file),
  archiveResume: (id: string) => apiClient.delete<void>(`/profile/resumes/${id}`),

  // ATS Resume Builder (RESUME-009/010)
  generateResume: (templateId: ResumeTemplateId) =>
    apiClient.post<ResumeVersion>("/profile/resumes/generate", { templateId }),
  getResumeContent: (id: string) =>
    apiClient.get<GeneratedResumeMeta>(`/profile/resumes/${id}/content`),
  setResumeTemplate: (id: string, templateId: ResumeTemplateId) =>
    apiClient.put<GeneratedResumeMeta>(`/profile/resumes/${id}/template`, { templateId }),
  resumeDownloadUrl: (id: string) => apiClient.downloadUrl(`/profile/resumes/${id}/download`),
  resumePreviewUrl: (id: string) => apiClient.downloadUrl(`/profile/resumes/${id}/preview`),

  getResumeExtraction: (resumeId: string) =>
    apiClient.get<ResumeExtraction>(`/profile/resumes/${resumeId}/extraction`),
  confirmResumeExtraction: (resumeId: string, data: ConfirmResumeExtractionPayload) =>
    apiClient.post<void>(`/profile/resumes/${resumeId}/extraction/confirm`, data),
  discardResumeExtraction: (resumeId: string) =>
    apiClient.post<void>(`/profile/resumes/${resumeId}/extraction/discard`),

  getCompleteness: () => apiClient.get<Completeness>("/profile/completeness"),
};
