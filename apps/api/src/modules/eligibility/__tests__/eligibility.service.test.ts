import { describe, it, expect, vi, beforeEach } from "vitest";
import { eligibilityService } from "../eligibility.service";
import { studentsService } from "../../students";
import { skillsService } from "../../talent-profile/skills";
import { certificationsService } from "../../talent-profile/certifications";
import { jobsService } from "../../jobs";

vi.mock("../../students", () => ({ studentsService: { getProfile: vi.fn() } }));
vi.mock("../../talent-profile/skills", () => ({ skillsService: { list: vi.fn() } }));
vi.mock("../../talent-profile/certifications", () => ({ certificationsService: { list: vi.fn() } }));
vi.mock("../../jobs", () => ({ jobsService: { list: vi.fn() } }));

const baseStudent = {
  branch: "CSE",
  currentCgpa: 8.0,
  activeBacklogs: 0,
  graduationYear: 2026,
};

const baseJob = {
  id: "job-1",
  eligibleBranches: ["CSE", "IT"],
  minCgpa: 7.5,
  maxActiveBacklogs: 0,
  minGraduationYear: 2026,
  maxGraduationYear: 2026,
  requiredSkills: ["Node.js", "SQL"],
  requiredCertifications: [],
};

describe("eligibilityService.listJobsForStudent", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(jobsService.list).mockResolvedValue([baseJob] as never);
    vi.mocked(certificationsService.list).mockResolvedValue([]);
  });

  it("marks a student eligible when every hard criterion is satisfied", async () => {
    vi.mocked(studentsService.getProfile).mockResolvedValue(baseStudent as never);
    vi.mocked(skillsService.list).mockResolvedValue([{ name: "Node.js" }, { name: "SQL" }] as never);

    const [result] = await eligibilityService.listJobsForStudent("student-1");

    expect(result.eligibility.isEligible).toBe(true);
    expect(result.eligibility.criteria.every((c) => c.satisfied)).toBe(true);
  });

  it("matches a branch code against a full branch name on file, e.g. CSBS within 'Computer Science and Business Systems (CSBS)'", async () => {
    vi.mocked(studentsService.getProfile).mockResolvedValue({
      ...baseStudent,
      branch: "Computer Science and Business Systems (CSBS)",
    } as never);
    vi.mocked(jobsService.list).mockResolvedValue([{ ...baseJob, eligibleBranches: ["CSE", "IT", "CSBS"] }] as never);
    vi.mocked(skillsService.list).mockResolvedValue([{ name: "Node.js" }, { name: "SQL" }] as never);

    const [result] = await eligibilityService.listJobsForStudent("student-1");

    const branchCriterion = result.eligibility.criteria.find((c) => c.label === "Branch");
    expect(branchCriterion?.satisfied).toBe(true);
  });

  it("marks a student ineligible on a wrong branch, independent of skills", async () => {
    vi.mocked(studentsService.getProfile).mockResolvedValue({ ...baseStudent, branch: "Mechanical" } as never);
    vi.mocked(skillsService.list).mockResolvedValue([{ name: "Node.js" }, { name: "SQL" }] as never);

    const [result] = await eligibilityService.listJobsForStudent("student-1");

    expect(result.eligibility.isEligible).toBe(false);
    const branchCriterion = result.eligibility.criteria.find((c) => c.label === "Branch");
    expect(branchCriterion?.satisfied).toBe(false);
  });

  it("treats a missing CGPA on file as not satisfying a minCgpa requirement", async () => {
    vi.mocked(studentsService.getProfile).mockResolvedValue({ ...baseStudent, currentCgpa: null } as never);
    vi.mocked(skillsService.list).mockResolvedValue([]);

    const [result] = await eligibilityService.listJobsForStudent("student-1");

    const cgpaCriterion = result.eligibility.criteria.find((c) => c.label === "Minimum CGPA");
    expect(cgpaCriterion?.satisfied).toBe(false);
  });

  it("computes skill gap independently of eligibility, case-insensitively", async () => {
    vi.mocked(studentsService.getProfile).mockResolvedValue({ ...baseStudent, branch: "Mechanical" } as never);
    vi.mocked(skillsService.list).mockResolvedValue([{ name: "node.js" }] as never);

    const [result] = await eligibilityService.listJobsForStudent("student-1");

    expect(result.eligibility.isEligible).toBe(false);
    expect(result.skillGap.matchedSkills).toEqual(["Node.js"]);
    expect(result.skillGap.missingSkills).toEqual(["SQL"]);
  });

  it("does not gate eligibility on backlogs when maxActiveBacklogs is unset", async () => {
    vi.mocked(studentsService.getProfile).mockResolvedValue({ ...baseStudent, activeBacklogs: 3 } as never);
    vi.mocked(jobsService.list).mockResolvedValue([{ ...baseJob, maxActiveBacklogs: null }] as never);
    vi.mocked(skillsService.list).mockResolvedValue([{ name: "Node.js" }, { name: "SQL" }] as never);

    const [result] = await eligibilityService.listJobsForStudent("student-1");

    expect(result.eligibility.criteria.some((c) => c.label === "Active backlogs")).toBe(false);
    expect(result.eligibility.isEligible).toBe(true);
  });
});
