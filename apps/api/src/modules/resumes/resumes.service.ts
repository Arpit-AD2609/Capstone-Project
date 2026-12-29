import type { Prisma } from "@prisma/client";
import { NotFoundError, ValidationError } from "@placivo/error-definitions";
import type { ConfirmResumeExtractionInput, GenerateResumeInput } from "@placivo/validation-schemas";
import { buildStorageKey } from "../../shared/storage/storage.interface";
import { storageProvider } from "../../shared/storage/local-provider";
import { aiClient, AIServiceError } from "../../shared/ai-client";
import type { GeneratedResumePayload } from "../../shared/ai-client/types";
import { studentsService } from "../students";
import { academicService } from "../talent-profile/academic";
import { skillsService } from "../talent-profile/skills";
import { projectsService } from "../talent-profile/projects";
import { experienceService } from "../talent-profile/experience";
import { certificationsService } from "../talent-profile/certifications";
import { hackathonsService } from "../talent-profile/hackathons";
import { openSourceService } from "../talent-profile/open-source";
import { externalProfilesService } from "../external-profiles";
import { resumesRepository } from "./resumes.repository";

function dateRange(start?: Date | null, end?: Date | null): string | undefined {
  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  if (start && end) return `${fmt(start)} - ${fmt(end)}`;
  if (start) return `${fmt(start)} - Present`;
  if (end) return fmt(end);
  return undefined;
}

// Assembles the student's Talent Profile into a plain object apps/ai rewrites
// into ATS resume content. Every field is pulled through the owning
// submodule's own service — never a direct repository/table read — per
// ARCHITECTURE.md §6.3.
async function assembleProfileForResume(studentId: string) {
  const [student, academic, skills, projects, experience, certifications, hackathons, openSource, externalProfiles] =
    await Promise.all([
      studentsService.getProfile(studentId),
      academicService.getAcademicHistory(studentId),
      skillsService.list(studentId),
      projectsService.list(studentId),
      experienceService.list(studentId),
      certificationsService.list(studentId),
      hackathonsService.list(studentId),
      openSourceService.list(studentId),
      externalProfilesService.list(studentId),
    ]);

  return {
    basics: {
      fullName: student.fullName,
      email: student.email,
      phone: student.phone,
      location: student.location,
      college: student.college,
      degree: student.degree,
      branch: student.branch,
      graduationYear: student.graduationYear,
      currentCgpa: student.currentCgpa,
      bio: student.bio,
    },
    links: externalProfiles.map((p) => ({ platform: p.platform, url: p.profileUrl, username: p.username })),
    academic: {
      currentCgpa: student.currentCgpa,
      priorEducation: academic.priorEducation.map((e) => ({
        level: e.level,
        institute: e.institute,
        board: e.board,
        percentage: e.percentage,
        yearOfPassing: e.yearOfPassing,
      })),
    },
    experience: experience.map((e) => ({
      organization: e.organization,
      role: e.role,
      type: e.type,
      description: e.description,
      technologies: e.technologies,
      dates: dateRange(e.startDate, e.endDate),
    })),
    projects: projects.map((p) => ({
      name: p.name,
      description: p.description,
      problemSolved: p.problemSolved,
      technologies: p.technologies,
      role: p.role,
      achievement: p.achievement,
      link: p.githubUrl || p.demoUrl || undefined,
      dates: dateRange(p.startDate, p.endDate),
    })),
    skills: skills.map((s) => ({ name: s.name, category: s.category, proficiency: s.proficiency })),
    certifications: certifications.map((c) => ({ name: c.name, issuer: c.issuer })),
    hackathons: hackathons.map((h) => ({
      name: h.name,
      organizer: h.organizer,
      position: h.position,
      projectName: h.projectName,
      achievement: h.achievement,
      technologies: h.technologies,
    })),
    openSource: openSource.map((o) => ({
      repository: o.repository,
      organization: o.organization,
      contributionType: o.contributionType,
      description: o.description,
    })),
  };
}

// RESUME-003's apps/ai capability only reads PDF/DOCX text — matches
// extraction_service.py's supported types. Scanned images and legacy .doc
// are stored fine but silently skip auto-fill rather than erroring.
const EXTRACTABLE_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002";
}

export const resumesService = {
  list: (studentId: string) => resumesRepository.list(studentId),
  count: (studentId: string) => resumesRepository.count(studentId),

  async upload(studentId: string, file: Express.Multer.File) {
    const version = await resumesRepository.nextVersion(studentId);
    const key = buildStorageKey("resumes", studentId, String(version), file.originalname);
    await storageProvider.upload(key, file.buffer);

    const resume = await resumesRepository.create({
      studentId,
      filename: file.originalname,
      storageKey: key,
      fileType: file.mimetype,
      fileSizeBytes: file.size,
      version,
    });

    // RESUME-003/004 — best-effort AI extraction. A parsing/AI failure must
    // never block the upload itself (spec §13's "resume parsing failure"
    // edge case) — the resume is already safely stored either way, and the
    // student can always fall back to filling the profile in manually.
    let extraction: { status: "PENDING" | "FAILED" } | null = null;
    if (EXTRACTABLE_MIME_TYPES.has(file.mimetype)) {
      try {
        const extracted = await aiClient.extractResume({
          studentId,
          fileBuffer: file.buffer,
          mimeType: file.mimetype,
        });
        await resumesRepository.createExtraction({
          resumeVersionId: resume.id,
          studentId,
          extractedData: extracted as unknown as Prisma.InputJsonValue,
        });
        extraction = { status: "PENDING" };
      } catch (error) {
        await resumesRepository.createFailedExtraction({
          resumeVersionId: resume.id,
          studentId,
          failureReason: error instanceof AIServiceError ? error.message : "Unknown extraction failure",
        });
        extraction = { status: "FAILED" };
      }
    }

    return { ...resume, extraction };
  },

  async download(studentId: string, id: string) {
    const resume = await resumesRepository.findOwned(studentId, id);
    if (!resume) throw new NotFoundError("Resume");
    if (!resume.storageKey || !resume.fileType) {
      // GENERATED resumes have no stored file — the student exports them from
      // the builder via browser print-to-PDF (roadmap RESUME-010).
      throw new ValidationError("This is a generated resume — open it in the Resume Builder to download.");
    }
    const buffer = await storageProvider.read(resume.storageKey);
    return { buffer, filename: resume.filename, fileType: resume.fileType };
  },

  async archive(studentId: string, id: string) {
    const result = await resumesRepository.archive(studentId, id);
    if (result.count === 0) throw new NotFoundError("Resume");
  },

  // --- ATS Resume Builder (RESUME-009/010, profile-driven) --------------

  async generateResume(studentId: string, input: GenerateResumeInput) {
    const profile = await assembleProfileForResume(studentId);
    if (!profile.basics.fullName) {
      throw new ValidationError("Add your name to your profile before generating a resume.");
    }

    let content: GeneratedResumePayload;
    try {
      content = await aiClient.generateResume({ studentId, profile });
    } catch (error) {
      // Surface a clean "AI processing delayed/unavailable" message rather
      // than a 500, per spec §13.
      throw new ValidationError(
        error instanceof AIServiceError
          ? `Resume generation is unavailable right now: ${error.message}`
          : "Resume generation failed. Please try again.",
      );
    }

    const version = await resumesRepository.nextVersion(studentId);
    return resumesRepository.createGenerated({
      studentId,
      filename: `${(profile.basics.fullName || "resume").replace(/\s+/g, "_")}_Resume_v${version}`,
      version,
      generatedContent: content as unknown as Prisma.InputJsonValue,
      templateId: input.templateId,
    });
  },

  async getGeneratedContent(studentId: string, id: string) {
    const resume = await resumesRepository.findOwned(studentId, id);
    if (!resume || resume.source !== "GENERATED" || !resume.generatedContent) {
      throw new NotFoundError("Generated resume");
    }
    return {
      id: resume.id,
      version: resume.version,
      templateId: resume.templateId,
      filename: resume.filename,
      content: resume.generatedContent as unknown as GeneratedResumePayload,
      createdAt: resume.createdAt,
    };
  },

  async setTemplate(studentId: string, id: string, templateId: string) {
    const result = await resumesRepository.setTemplate(studentId, id, templateId);
    if (result.count === 0) throw new NotFoundError("Generated resume");
    return resumesService.getGeneratedContent(studentId, id);
  },

  // --- RESUME-004/005/006: the review → confirm → writeback boundary -----

  async getExtraction(studentId: string, resumeId: string) {
    const extraction = await resumesRepository.findExtractionByResume(studentId, resumeId);
    if (!extraction) throw new NotFoundError("Resume extraction");
    return extraction;
  },

  async confirmExtraction(studentId: string, resumeId: string, input: ConfirmResumeExtractionInput) {
    const extraction = await resumesRepository.findExtractionByResume(studentId, resumeId);
    if (!extraction) throw new NotFoundError("Resume extraction");
    if (extraction.status !== "PENDING") {
      throw new ValidationError("This extraction has already been reviewed");
    }

    // Writeback goes through each submodule's own service interface only —
    // never a direct table write from here — per ARCHITECTURE.md §6.3/§11.
    // This is the confirmation boundary: nothing the student didn't approve
    // (and nothing they removed from the review screen) ever reaches these
    // tables.
    if (input.basicInfo && Object.keys(input.basicInfo).length > 0) {
      await studentsService.updateProfile(studentId, input.basicInfo);
    }
    for (const skill of input.skills) {
      await skillsService.create(studentId, skill).catch((error) => {
        if (!isUniqueConstraintError(error)) throw error;
      });
    }
    for (const project of input.projects) {
      await projectsService.create(studentId, project);
    }
    for (const experience of input.experience) {
      await experienceService.create(studentId, experience);
    }
    for (const certification of input.certifications) {
      await certificationsService.create(studentId, certification);
    }
    for (const externalProfile of input.externalProfiles) {
      await externalProfilesService.connect(studentId, externalProfile);
    }

    await resumesRepository.updateExtractionStatus(extraction.id, "CONFIRMED", new Date());
  },

  async discardExtraction(studentId: string, resumeId: string) {
    const extraction = await resumesRepository.findExtractionByResume(studentId, resumeId);
    if (!extraction) throw new NotFoundError("Resume extraction");
    await resumesRepository.updateExtractionStatus(extraction.id, "DISCARDED");
  },
};
