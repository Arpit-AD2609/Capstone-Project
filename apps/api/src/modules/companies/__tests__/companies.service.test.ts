import { describe, it, expect, vi, beforeEach } from "vitest";
import { companiesService } from "../companies.service";
import { companiesRepository } from "../companies.repository";

vi.mock("../companies.repository", () => ({
  companiesRepository: {
    list: vi.fn(),
    listActive: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    setActive: vi.fn(),
    count: vi.fn(),
  },
}));

describe("companiesService", () => {
  beforeEach(() => vi.resetAllMocks());

  it("throws NotFoundError when the company does not exist", async () => {
    vi.mocked(companiesRepository.findById).mockResolvedValue(null);

    await expect(companiesService.getById("company-x")).rejects.toThrow("Company not found");
  });

  it("throws ConflictError on a duplicate company name", async () => {
    vi.mocked(companiesRepository.create).mockRejectedValue({ code: "P2002" });

    await expect(
      companiesService.create("admin-1", { name: "Acme" } as never),
    ).rejects.toThrow("A company with this name already exists");
  });

  it("throws ConflictError when creating a job for a deactivated company", async () => {
    vi.mocked(companiesRepository.findById).mockResolvedValue({ id: "company-x", isActive: false } as never);

    await expect(companiesService.assertExistsAndActive("company-x")).rejects.toThrow(
      "Cannot create a job for a deactivated company",
    );
  });

  it("passes through assertExistsAndActive for an active company", async () => {
    const company = { id: "company-x", isActive: true };
    vi.mocked(companiesRepository.findById).mockResolvedValue(company as never);

    await expect(companiesService.assertExistsAndActive("company-x")).resolves.toEqual(company);
  });

  it("soft-deletes via setActive rather than a hard delete", async () => {
    vi.mocked(companiesRepository.setActive).mockResolvedValue({ count: 1 });
    vi.mocked(companiesRepository.findById).mockResolvedValue({ id: "company-x", isActive: false } as never);

    await companiesService.setActive("company-x", false);

    expect(companiesRepository.setActive).toHaveBeenCalledWith("company-x", false);
  });
});
