import { describe, it, expect, vi, beforeEach } from "vitest";
import { jobsService } from "../jobs.service";
import { jobsRepository } from "../jobs.repository";
import { companiesService } from "../../companies";

vi.mock("../jobs.repository", () => ({
  jobsRepository: {
    list: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    setStatus: vi.fn(),
    count: vi.fn(),
  },
}));

vi.mock("../../companies", () => ({
  companiesService: {
    assertExistsAndActive: vi.fn(),
  },
}));

describe("jobsService", () => {
  beforeEach(() => vi.resetAllMocks());

  it("validates the company exists and is active before creating a job", async () => {
    vi.mocked(companiesService.assertExistsAndActive).mockResolvedValue({ id: "company-1" } as never);
    vi.mocked(jobsRepository.create).mockResolvedValue({ id: "job-1" } as never);

    await jobsService.create("admin-1", { companyId: "company-1" } as never);

    expect(companiesService.assertExistsAndActive).toHaveBeenCalledWith("company-1");
    expect(jobsRepository.create).toHaveBeenCalledWith("admin-1", { companyId: "company-1" });
  });

  it("refuses to publish a job that isn't DRAFT", async () => {
    vi.mocked(jobsRepository.findById).mockResolvedValue({ id: "job-1", status: "PUBLISHED" } as never);

    await expect(jobsService.publish("job-1")).rejects.toThrow("Cannot publish a job with status PUBLISHED");
    expect(jobsRepository.setStatus).not.toHaveBeenCalled();
  });

  it("publishes a DRAFT job and stamps publishedAt", async () => {
    vi.mocked(jobsRepository.findById).mockResolvedValue({ id: "job-1", status: "DRAFT" } as never);
    vi.mocked(jobsRepository.setStatus).mockResolvedValue({ count: 1 });

    await jobsService.publish("job-1");

    expect(jobsRepository.setStatus).toHaveBeenCalledWith("job-1", "PUBLISHED", expect.any(Date));
  });

  it("refuses to close a job that isn't PUBLISHED", async () => {
    vi.mocked(jobsRepository.findById).mockResolvedValue({ id: "job-1", status: "DRAFT" } as never);

    await expect(jobsService.close("job-1")).rejects.toThrow("Cannot close a job with status DRAFT");
  });

  it("refuses to edit a job once it is no longer DRAFT", async () => {
    vi.mocked(jobsRepository.findById).mockResolvedValue({ id: "job-1", status: "PUBLISHED" } as never);

    await expect(jobsService.update("job-1", { role: "New role" } as never)).rejects.toThrow(
      "Only draft jobs can be edited",
    );
    expect(jobsRepository.update).not.toHaveBeenCalled();
  });
});
