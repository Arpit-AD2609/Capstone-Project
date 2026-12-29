import { prisma } from "../../shared/database/client";
import type { CreateJobInput, UpdateJobInput } from "@placivo/validation-schemas";
import type { JobStatus } from "@placivo/enums-constants";

// The ONLY code that queries the `jobs` table, per ARCHITECTURE.md §6.3/§13.
export const jobsRepository = {
  list(filter?: { status?: JobStatus; companyId?: string }) {
    return prisma.job.findMany({
      where: { status: filter?.status, companyId: filter?.companyId },
      include: { company: true },
      orderBy: { createdAt: "desc" },
    });
  },
  findById(id: string) {
    return prisma.job.findUnique({ where: { id }, include: { company: true } });
  },
  create(adminId: string, input: CreateJobInput) {
    return prisma.job.create({ data: { ...input, createdById: adminId }, include: { company: true } });
  },
  update(id: string, input: UpdateJobInput) {
    return prisma.job.updateMany({ where: { id }, data: input });
  },
  setStatus(id: string, status: JobStatus, publishedAt?: Date | null) {
    return prisma.job.updateMany({
      where: { id },
      data: publishedAt === undefined ? { status } : { status, publishedAt },
    });
  },
  count(filter?: { status?: JobStatus }) {
    return prisma.job.count({ where: { status: filter?.status } });
  },
};
