import { NotFoundError, ConflictError } from "@placivo/error-definitions";
import type { CreateJobInput, UpdateJobInput } from "@placivo/validation-schemas";
import type { JobStatus } from "@placivo/enums-constants";
import { companiesService } from "../companies";
import { jobsRepository } from "./jobs.repository";

export const jobsService = {
  list: (filter?: { status?: JobStatus; companyId?: string }) => jobsRepository.list(filter),

  async getById(id: string) {
    const job = await jobsRepository.findById(id);
    if (!job) throw new NotFoundError("Job");
    return job;
  },

  async create(adminId: string, input: CreateJobInput) {
    await companiesService.assertExistsAndActive(input.companyId);
    return jobsRepository.create(adminId, input);
  },

  // Edits are only allowed while a job is still DRAFT. Once PUBLISHED, an
  // edit would need JobVersion snapshotting to avoid silently invalidating
  // eligibility results already shown to students (PROJECT_SPECIFICATION.md
  // §5.4's edge case) — JobVersion is deferred (see schema.prisma), so we
  // avoid the edge case entirely rather than handle it unsafely.
  async update(id: string, input: UpdateJobInput) {
    const job = await jobsService.getById(id);
    if (job.status !== "DRAFT") {
      throw new ConflictError("Only draft jobs can be edited — close and repost to change a published job");
    }
    if (input.companyId) await companiesService.assertExistsAndActive(input.companyId);
    const result = await jobsRepository.update(id, input);
    if (result.count === 0) throw new NotFoundError("Job");
    return jobsRepository.findById(id);
  },

  async publish(id: string) {
    const job = await jobsService.getById(id);
    if (job.status !== "DRAFT") throw new ConflictError(`Cannot publish a job with status ${job.status}`);
    await jobsRepository.setStatus(id, "PUBLISHED", new Date());
    return jobsRepository.findById(id);
  },

  async close(id: string) {
    const job = await jobsService.getById(id);
    if (job.status !== "PUBLISHED") throw new ConflictError(`Cannot close a job with status ${job.status}`);
    await jobsRepository.setStatus(id, "CLOSED");
    return jobsRepository.findById(id);
  },

  count: (filter?: { status?: JobStatus }) => jobsRepository.count(filter),
};
