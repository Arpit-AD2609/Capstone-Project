import { describe, it, expect, vi } from "vitest";
import { completenessService } from "../completeness.service";
import { studentsService } from "../../../students";
import { academicService } from "../../academic";
import { skillsService } from "../../skills";
import { projectsService } from "../../projects";
import { experienceService } from "../../experience";
import { certificationsService } from "../../certifications";
import { hackathonsService } from "../../hackathons";
import { openSourceService } from "../../open-source";
import { externalProfilesService } from "../../../external-profiles";
import { resumesService } from "../../../resumes";

vi.mock("../../../students", () => ({ studentsService: { getProfile: vi.fn() } }));
vi.mock("../../academic", () => ({ academicService: { getAcademicHistory: vi.fn() } }));
vi.mock("../../skills", () => ({ skillsService: { count: vi.fn() } }));
vi.mock("../../projects", () => ({ projectsService: { count: vi.fn() } }));
vi.mock("../../experience", () => ({ experienceService: { count: vi.fn() } }));
vi.mock("../../certifications", () => ({ certificationsService: { count: vi.fn() } }));
vi.mock("../../hackathons", () => ({ hackathonsService: { count: vi.fn() } }));
vi.mock("../../open-source", () => ({ openSourceService: { count: vi.fn() } }));
vi.mock("../../../external-profiles", () => ({ externalProfilesService: { list: vi.fn() } }));
vi.mock("../../../resumes", () => ({ resumesService: { count: vi.fn() } }));

// Formal test of the deterministic, documented formula from FR-213 — same
// profile state must always produce the same percentage (no AI, no
// randomness), and an empty profile must score near-zero rather than
// something arbitrary.
describe("completenessService.compute", () => {
  it("scores an entirely empty new-signup profile at (or very near) 0%", async () => {
    vi.mocked(studentsService.getProfile).mockResolvedValue({
      fullName: "Roshan Shaikh",
      phone: null,
      location: null,
      college: null,
      degree: null,
      branch: null,
      graduationYear: null,
    } as never);
    vi.mocked(academicService.getAcademicHistory).mockResolvedValue({ semesters: [], priorEducation: [] } as never);
    vi.mocked(skillsService.count).mockResolvedValue(0);
    vi.mocked(projectsService.count).mockResolvedValue(0);
    vi.mocked(experienceService.count).mockResolvedValue(0);
    vi.mocked(certificationsService.count).mockResolvedValue(0);
    vi.mocked(hackathonsService.count).mockResolvedValue(0);
    vi.mocked(openSourceService.count).mockResolvedValue(0);
    vi.mocked(externalProfilesService.list).mockResolvedValue([]);
    vi.mocked(resumesService.count).mockResolvedValue(0);

    const result = await completenessService.compute("student-1");

    // Only "fullName" out of 7 basic-info fields is present -> a small
    // non-zero contribution from BASIC_INFO alone (1/7 of that category's
    // 10-point weight ≈ 1.4 points), everything else 0%.
    expect(result.overallPercentage).toBeGreaterThanOrEqual(0);
    expect(result.overallPercentage).toBeLessThan(5);
    expect(result.breakdown.find((b) => b.category === "SKILLS")?.percentage).toBe(0);
    expect(result.breakdown.find((b) => b.category === "RESUME")?.percentage).toBe(0);
  });

  it("is fully deterministic: identical inputs always produce identical output", async () => {
    vi.mocked(studentsService.getProfile).mockResolvedValue({
      fullName: "Roshan Shaikh",
      phone: "9999999999",
      location: "Pune",
      college: "ABC Institute",
      degree: "BTech",
      branch: "CSBS",
      graduationYear: 2027,
    } as never);
    vi.mocked(academicService.getAcademicHistory).mockResolvedValue({
      semesters: [{ semester: 1, cgpa: 8.5 }],
      priorEducation: [],
    } as never);
    vi.mocked(skillsService.count).mockResolvedValue(5);
    vi.mocked(projectsService.count).mockResolvedValue(2);
    vi.mocked(experienceService.count).mockResolvedValue(1);
    vi.mocked(certificationsService.count).mockResolvedValue(1);
    vi.mocked(hackathonsService.count).mockResolvedValue(1);
    vi.mocked(openSourceService.count).mockResolvedValue(0);
    vi.mocked(externalProfilesService.list).mockResolvedValue([{ platform: "GITHUB" }] as never);
    vi.mocked(resumesService.count).mockResolvedValue(1);

    const first = await completenessService.compute("student-1");
    const second = await completenessService.compute("student-1");

    expect(first.overallPercentage).toBe(second.overallPercentage);
    expect(first.overallPercentage).toBeGreaterThan(50); // most categories satisfied here
  });
});
