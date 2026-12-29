"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { profileApi } from "./api";
import type {
  Certification,
  Experience,
  ExternalPlatformProfile,
  Hackathon,
  OpenSourceContribution,
  PriorEducation,
  Project,
  ResumeTemplateId,
  SemesterRecord,
  Skill,
  StudentProfile,
} from "./types";

// One query-key namespace per resource, invalidated together with
// "completeness" and "dashboard-summary" on every mutation — since adding a
// skill/project/etc. always changes both of those. This is the pattern every
// section hook below follows, rather than each section managing its own
// cache invalidation rules.
function invalidateProfileWide(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["completeness"] });
  queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
}

export function useStudentProfile() {
  return useQuery({ queryKey: ["profile", "me"], queryFn: profileApi.getMe });
}

export function useUpdateStudentProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<StudentProfile>) => profileApi.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useUploadProfilePhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => profileApi.uploadPhoto(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useRemoveProfilePhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => profileApi.removePhoto(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useAcademicHistory() {
  return useQuery({ queryKey: ["academic"], queryFn: profileApi.getAcademic });
}

export function useUpsertSemester() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<SemesterRecord> & { semester: number }) => profileApi.upsertSemester(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["academic"] });
      queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useDeleteSemester() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => profileApi.deleteSemester(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["academic"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useUpsertPriorEducation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<PriorEducation> & { level: string }) => profileApi.upsertPriorEducation(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["academic"] }),
  });
}

export function useDeletePriorEducation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => profileApi.deletePriorEducation(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["academic"] }),
  });
}

export function useSkills() {
  return useQuery({ queryKey: ["skills"], queryFn: profileApi.listSkills });
}

export function useCreateSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Skill>) => profileApi.createSkill(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["skills"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useUpdateSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Skill> }) => profileApi.updateSkill(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["skills"] }),
  });
}

export function useDeleteSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => profileApi.deleteSkill(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["skills"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useProjects() {
  return useQuery({ queryKey: ["projects"], queryFn: profileApi.listProjects });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Project>) => profileApi.createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Project> }) => profileApi.updateProject(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => profileApi.deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useExperience() {
  return useQuery({ queryKey: ["experience"], queryFn: profileApi.listExperience });
}

export function useCreateExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Experience>) => profileApi.createExperience(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["experience"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useUpdateExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Experience> }) => profileApi.updateExperience(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["experience"] }),
  });
}

export function useDeleteExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => profileApi.deleteExperience(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["experience"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useCertifications() {
  return useQuery({ queryKey: ["certifications"], queryFn: profileApi.listCertifications });
}

export function useCreateCertification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Certification>) => profileApi.createCertification(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["certifications"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useDeleteCertification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => profileApi.deleteCertification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["certifications"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useUploadCertificationFile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => profileApi.uploadCertificationFile(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["certifications"] }),
  });
}

export function useHackathons() {
  return useQuery({ queryKey: ["hackathons"], queryFn: profileApi.listHackathons });
}

export function useCreateHackathon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Hackathon>) => profileApi.createHackathon(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hackathons"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useDeleteHackathon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => profileApi.deleteHackathon(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hackathons"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useUploadHackathonCertificate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => profileApi.uploadHackathonCertificate(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["hackathons"] }),
  });
}

export function useOpenSourceContributions() {
  return useQuery({ queryKey: ["open-source"], queryFn: profileApi.listOpenSource });
}

export function useCreateOpenSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<OpenSourceContribution>) => profileApi.createOpenSource(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["open-source"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useUploadOpenSourceEvidence() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => profileApi.uploadOpenSourceEvidence(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["open-source"] }),
  });
}

export function useDeleteOpenSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => profileApi.deleteOpenSource(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["open-source"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useExternalProfiles() {
  return useQuery({ queryKey: ["external-profiles"], queryFn: profileApi.listExternalProfiles });
}

export function useConnectExternalProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ platform, data }: { platform: string; data: { username?: string; profileUrl: string } }) =>
      profileApi.connectExternalProfile(platform, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["external-profiles"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useDisconnectExternalProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (platform: string) => profileApi.disconnectExternalProfile(platform),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["external-profiles"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useSyncExternalProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (platform: string) => profileApi.syncExternalProfile(platform),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["external-profiles"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useResumes() {
  return useQuery({ queryKey: ["resumes"], queryFn: profileApi.listResumes });
}

export function useUploadResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => profileApi.uploadResume(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useGenerateResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (templateId: ResumeTemplateId) => profileApi.generateResume(templateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useResumeContent(resumeId: string | null) {
  return useQuery({
    queryKey: ["resume-content", resumeId],
    queryFn: () => profileApi.getResumeContent(resumeId as string),
    enabled: !!resumeId,
    retry: false,
  });
}

export function useSetResumeTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, templateId }: { id: string; templateId: ResumeTemplateId }) =>
      profileApi.setResumeTemplate(id, templateId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["resume-content", data.id] });
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
    },
  });
}

export function useResumeExtraction(resumeId: string | null) {
  return useQuery({
    queryKey: ["resume-extraction", resumeId],
    queryFn: () => profileApi.getResumeExtraction(resumeId as string),
    enabled: !!resumeId,
    retry: false,
  });
}

export function useConfirmResumeExtraction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ resumeId, data }: { resumeId: string; data: Parameters<typeof profileApi.confirmResumeExtraction>[1] }) =>
      profileApi.confirmResumeExtraction(resumeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resume-extraction"] });
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
      queryClient.invalidateQueries({ queryKey: ["academic"] });
      queryClient.invalidateQueries({ queryKey: ["skills"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["experience"] });
      queryClient.invalidateQueries({ queryKey: ["certifications"] });
      queryClient.invalidateQueries({ queryKey: ["external-profiles"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useDiscardResumeExtraction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (resumeId: string) => profileApi.discardResumeExtraction(resumeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resume-extraction"] });
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
    },
  });
}

export function useArchiveResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => profileApi.archiveResume(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      invalidateProfileWide(queryClient);
    },
  });
}

export function useCompleteness() {
  return useQuery({ queryKey: ["completeness"], queryFn: profileApi.getCompleteness });
}
