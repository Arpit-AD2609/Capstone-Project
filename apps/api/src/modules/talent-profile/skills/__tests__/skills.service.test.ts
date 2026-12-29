import { describe, it, expect, vi, beforeEach } from "vitest";
import { skillsService } from "../skills.service";
import { skillsRepository } from "../skills.repository";

vi.mock("../skills.repository", () => ({
  skillsRepository: {
    update: vi.fn(),
    remove: vi.fn(),
    findById: vi.fn(),
    list: vi.fn(),
    create: vi.fn(),
    count: vi.fn(),
  },
}));

// Covers the cross-student ownership boundary (FR-002 / CLAUDE.md §4):
// update/remove always scope by { id, studentId } together, so a student
// can never affect another student's row even if they guess a valid id.
describe("skillsService", () => {
  beforeEach(() => vi.resetAllMocks());

  it("throws NotFoundError when the skill does not belong to this student", async () => {
    vi.mocked(skillsRepository.update).mockResolvedValue({ count: 0 });

    await expect(skillsService.update("student-1", "skill-x", { name: "Python" })).rejects.toThrow(
      "Skill not found",
    );
  });

  it("returns the updated skill when ownership matches", async () => {
    vi.mocked(skillsRepository.update).mockResolvedValue({ count: 1 });
    vi.mocked(skillsRepository.findById).mockResolvedValue({ id: "skill-x", name: "Python" } as never);

    const result = await skillsService.update("student-1", "skill-x", { name: "Python" });

    expect(result).toEqual({ id: "skill-x", name: "Python" });
    expect(skillsRepository.update).toHaveBeenCalledWith("student-1", "skill-x", { name: "Python" });
  });

  it("throws NotFoundError when removing a skill that isn't this student's", async () => {
    vi.mocked(skillsRepository.remove).mockResolvedValue({ count: 0 });

    await expect(skillsService.remove("student-1", "skill-x")).rejects.toThrow("Skill not found");
  });
});
