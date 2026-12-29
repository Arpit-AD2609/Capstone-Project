import { studentsService } from "../students";
import { academicService } from "../talent-profile/academic";
import { skillsService } from "../talent-profile/skills";
import { projectsService } from "../talent-profile/projects";
import { experienceService } from "../talent-profile/experience";
import { certificationsService } from "../talent-profile/certifications";
import { hackathonsService } from "../talent-profile/hackathons";
import { openSourceService } from "../talent-profile/open-source";
import { completenessService } from "../talent-profile/completeness";
import { externalProfilesService } from "../external-profiles";
import { resumesService } from "../resumes";

// The dashboard module is a pure read-aggregator — STUDENTUI-001..004's
// backing endpoint. It owns no tables of its own; every field below is
// fetched through the owning module's public service interface, per
// ARCHITECTURE.md §6.3 (no dashboard-owned shortcut into another module's data).
export const dashboardService = {
  async getSummary(studentId: string) {
    const [
      student,
      academic,
      skills,
      projects,
      experience,
      certifications,
      hackathons,
      openSource,
      externalProfiles,
      resumes,
      completeness,
    ] = await Promise.all([
      studentsService.getProfile(studentId),
      academicService.getAcademicHistory(studentId),
      skillsService.list(studentId),
      projectsService.list(studentId),
      experienceService.list(studentId),
      certificationsService.list(studentId),
      hackathonsService.list(studentId),
      openSourceService.list(studentId),
      externalProfilesService.list(studentId),
      resumesService.list(studentId),
      completenessService.compute(studentId),
    ]);

    const verifiedCertifications = certifications.filter((c) => c.verificationStatus === "VERIFIED").length;
    const activeResumes = resumes.filter((r) => r.status === "ACTIVE");

    return {
      profile: {
        fullName: student.fullName,
        photoUrl: student.photoUrl,
        photoStorageKey: student.photoStorageKey,
        bio: student.bio,
        branch: student.branch,
        college: student.college,
        graduationYear: student.graduationYear,
      },
      completeness,
      academic: {
        currentCgpa: student.currentCgpa,
        activeBacklogs: student.activeBacklogs,
        semesterCount: academic.semesters.length,
        latestSemester: academic.semesters.at(-1) ?? null,
        trend: academic.semesters.map((s) => ({ semester: s.semester, cgpa: s.cgpa ?? null, sgpa: s.sgpa ?? null })),
      },
      skills: {
        total: skills.length,
        top: skills.slice(0, 8),
        byCategory: groupCount(skills, (s) => s.category),
      },
      projects: {
        total: projects.length,
        recent: projects.slice(0, 4),
      },
      experience: {
        total: experience.length,
      },
      certifications: {
        total: certifications.length,
        verified: verifiedCertifications,
        recent: certifications.slice(0, 4),
      },
      hackathons: {
        total: hackathons.length,
        recent: hackathons.slice(0, 3),
      },
      openSource: {
        total: openSource.length,
        recent: openSource.slice(0, 3),
      },
      externalProfiles,
      resumes: {
        total: activeResumes.length,
        // The dashboard "Resume" card is about an uploaded file to attach to
        // applications — a GENERATED resume lives in the Resume Builder, not here.
        current: activeResumes.find((r) => r.source === "UPLOADED") ?? null,
        versions: resumes.slice(0, 5),
      },
    };
  },
};

function groupCount<T>(items: T[], keyFn: (item: T) => string): Record<string, number> {
  const result: Record<string, number> = {};
  for (const item of items) {
    const key = keyFn(item);
    result[key] = (result[key] ?? 0) + 1;
  }
  return result;
}
