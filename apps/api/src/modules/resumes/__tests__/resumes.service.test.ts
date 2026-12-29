import { describe, it, expect, vi, beforeEach } from "vitest";
import { resumesService } from "../resumes.service";
import { resumesRepository } from "../resumes.repository";
import { studentsService } from "../../students";
import { academicService } from "../../talent-profile/academic";
import { skillsService } from "../../talent-profile/skills";
import { projectsService } from "../../talent-profile/projects";
import { experienceService } from "../../talent-profile/experience";
import { certificationsService } from "../../talent-profile/certifications";
import { hackathonsService } from "../../talent-profile/hackathons";
import { openSourceService } from "../../talent-profile/open-source";
import { externalProfilesService } from "../../external-profiles";
import { aiClient } from "../../../shared/ai-client";

vi.mock("../resumes.repository", () => ({
  resumesRepository: {
    findExtractionByResume: vi.fn(),
    updateExtractionStatus: vi.fn(),
    nextVersion: vi.fn(),
    createGenerated: vi.fn(),
    findOwned: vi.fn(),
    setTemplate: vi.fn(),
  },
}));
vi.mock("../../students", () => ({
  studentsService: { updateProfile: vi.fn(), getProfile: vi.fn() },
}));
vi.mock("../../talent-profile/academic", () => ({
  academicService: { getAcademicHistory: vi.fn() },
}));
vi.mock("../../talent-profile/skills", () => ({ skillsService: { create: vi.fn(), list: vi.fn() } }));
vi.mock("../../talent-profile/projects", () => ({ projectsService: { create: vi.fn(), list: vi.fn() } }));
vi.mock("../../talent-profile/experience", () => ({ experienceService: { create: vi.fn(), list: vi.fn() } }));
vi.mock("../../talent-profile/certifications", () => ({
  certificationsService: { create: vi.fn(), list: vi.fn() },
}));
vi.mock("../../talent-profile/hackathons", () => ({ hackathonsService: { list: vi.fn() } }));
vi.mock("../../talent-profile/open-source", () => ({ openSourceService: { list: vi.fn() } }));
vi.mock("../../external-profiles", () => ({
  externalProfilesService: { connect: vi.fn(), list: vi.fn() },
}));
vi.mock("../../../shared/ai-client", () => ({
  aiClient: { extractResume: vi.fn(), generateResume: vi.fn() },
  AIServiceError: class AIServiceError extends Error {},
}));

// Covers RESUME-004/006's confirmation boundary: extracted data must sit
// PENDING until reviewed, and confirming writes through each submodule's own
// service — never a direct repository call from resumes.service.
describe("resumesService.confirmExtraction", () => {
  beforeEach(() => vi.resetAllMocks());

  it("throws NotFoundError when there is no extraction for this resume", async () => {
    vi.mocked(resumesRepository.findExtractionByResume).mockResolvedValue(null);

    await expect(
      resumesService.confirmExtraction("student-1", "resume-1", {
        skills: [],
        projects: [],
        experience: [],
        certifications: [],
        externalProfiles: [],
      }),
    ).rejects.toThrow("Resume extraction not found");
  });

  it("throws ValidationError when the extraction was already reviewed", async () => {
    vi.mocked(resumesRepository.findExtractionByResume).mockResolvedValue({
      id: "ext-1",
      status: "CONFIRMED",
    } as never);

    await expect(
      resumesService.confirmExtraction("student-1", "resume-1", {
        skills: [],
        projects: [],
        experience: [],
        certifications: [],
        externalProfiles: [],
      }),
    ).rejects.toThrow("already been reviewed");
  });

  it("writes each category through its owning submodule's service, then marks CONFIRMED", async () => {
    vi.mocked(resumesRepository.findExtractionByResume).mockResolvedValue({
      id: "ext-1",
      status: "PENDING",
    } as never);
    vi.mocked(skillsService.create).mockResolvedValue(undefined as never);

    await resumesService.confirmExtraction("student-1", "resume-1", {
      basicInfo: { fullName: "Test Student" },
      skills: [{ name: "Python", category: "LANGUAGE", proficiency: "BEGINNER" }],
      projects: [{ name: "Portfolio site", technologies: [] }],
      experience: [{ organization: "Acme", role: "Intern", type: "INTERNSHIP", technologies: [] }],
      certifications: [{ name: "AWS CCP", issuer: "AWS", associatedSkills: [] }],
      externalProfiles: [{ platform: "GITHUB", profileUrl: "https://github.com/test" }],
    });

    expect(studentsService.updateProfile).toHaveBeenCalledWith("student-1", { fullName: "Test Student" });
    expect(skillsService.create).toHaveBeenCalledWith(
      "student-1",
      expect.objectContaining({ name: "Python" }),
    );
    expect(projectsService.create).toHaveBeenCalledWith(
      "student-1",
      expect.objectContaining({ name: "Portfolio site" }),
    );
    expect(experienceService.create).toHaveBeenCalledWith(
      "student-1",
      expect.objectContaining({ organization: "Acme" }),
    );
    expect(certificationsService.create).toHaveBeenCalledWith(
      "student-1",
      expect.objectContaining({ name: "AWS CCP" }),
    );
    expect(externalProfilesService.connect).toHaveBeenCalledWith(
      "student-1",
      expect.objectContaining({ platform: "GITHUB" }),
    );
    expect(resumesRepository.updateExtractionStatus).toHaveBeenCalledWith("ext-1", "CONFIRMED", expect.any(Date));
  });

  it("skips a skill that collides with an existing one instead of failing the whole confirm", async () => {
    vi.mocked(resumesRepository.findExtractionByResume).mockResolvedValue({
      id: "ext-1",
      status: "PENDING",
    } as never);
    vi.mocked(skillsService.create).mockRejectedValue({ code: "P2002" });

    await resumesService.confirmExtraction("student-1", "resume-1", {
      skills: [{ name: "Python", category: "LANGUAGE", proficiency: "BEGINNER" }],
      projects: [],
      experience: [],
      certifications: [],
      externalProfiles: [],
    });

    expect(resumesRepository.updateExtractionStatus).toHaveBeenCalledWith("ext-1", "CONFIRMED", expect.any(Date));
  });
});

// ATS Resume Builder (RESUME-009/010) — assembles the Talent Profile via each
// submodule's own service, sends it to apps/ai, and persists the validated
// content as a GENERATED ResumeVersion.
describe("resumesService.generateResume", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(studentsService.getProfile).mockResolvedValue({
      fullName: "Roshan Shaikh",
      email: "roshan@example.com",
    } as never);
    vi.mocked(academicService.getAcademicHistory).mockResolvedValue({
      semesters: [],
      priorEducation: [],
    } as never);
    vi.mocked(skillsService.list).mockResolvedValue([] as never);
    vi.mocked(projectsService.list).mockResolvedValue([] as never);
    vi.mocked(experienceService.list).mockResolvedValue([] as never);
    vi.mocked(certificationsService.list).mockResolvedValue([] as never);
    vi.mocked(hackathonsService.list).mockResolvedValue([] as never);
    vi.mocked(openSourceService.list).mockResolvedValue([] as never);
    vi.mocked(externalProfilesService.list).mockResolvedValue([] as never);
    vi.mocked(resumesRepository.nextVersion).mockResolvedValue(3);
    vi.mocked(resumesRepository.createGenerated).mockResolvedValue({
      id: "rv-1",
      source: "GENERATED",
      version: 3,
      templateId: "jake",
    } as never);
  });

  it("assembles the profile, calls apps/ai, and stores a GENERATED version", async () => {
    vi.mocked(aiClient.generateResume).mockResolvedValue({
      header: { fullName: "Roshan Shaikh", links: [] },
      education: [],
      experience: [],
      projects: [],
      skills: [],
      achievements: [],
      certifications: [],
    } as never);

    const result = await resumesService.generateResume("student-1", { templateId: "jake" });

    expect(skillsService.list).toHaveBeenCalledWith("student-1");
    expect(aiClient.generateResume).toHaveBeenCalledWith(
      expect.objectContaining({ studentId: "student-1", profile: expect.any(Object) }),
    );
    expect(resumesRepository.createGenerated).toHaveBeenCalledWith(
      expect.objectContaining({ studentId: "student-1", version: 3, templateId: "jake" }),
    );
    expect(result).toMatchObject({ source: "GENERATED" });
  });

  it("refuses to generate when the profile has no name", async () => {
    vi.mocked(studentsService.getProfile).mockResolvedValue({ fullName: "" } as never);

    await expect(
      resumesService.generateResume("student-1", { templateId: "jake" }),
    ).rejects.toThrow(/Add your name/);
    expect(aiClient.generateResume).not.toHaveBeenCalled();
  });

  it("turns an AI failure into a clean ValidationError, not a 500", async () => {
    vi.mocked(aiClient.generateResume).mockRejectedValue(new Error("provider down"));

    await expect(
      resumesService.generateResume("student-1", { templateId: "modern" }),
    ).rejects.toThrow(/Resume generation failed/);
  });
});

describe("resumesService.discardExtraction", () => {
  beforeEach(() => vi.resetAllMocks());

  it("throws NotFoundError when there is no extraction for this resume", async () => {
    vi.mocked(resumesRepository.findExtractionByResume).mockResolvedValue(null);

    await expect(resumesService.discardExtraction("student-1", "resume-1")).rejects.toThrow(
      "Resume extraction not found",
    );
  });

  it("marks the extraction DISCARDED without touching any talent-profile service", async () => {
    vi.mocked(resumesRepository.findExtractionByResume).mockResolvedValue({
      id: "ext-1",
      status: "PENDING",
    } as never);

    await resumesService.discardExtraction("student-1", "resume-1");

    expect(resumesRepository.updateExtractionStatus).toHaveBeenCalledWith("ext-1", "DISCARDED");
    expect(studentsService.updateProfile).not.toHaveBeenCalled();
    expect(skillsService.create).not.toHaveBeenCalled();
  });
});
