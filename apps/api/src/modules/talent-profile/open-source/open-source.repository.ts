import { prisma } from "../../../shared/database/client";
import type { CreateOpenSourceInput } from "@placivo/validation-schemas";

export const openSourceRepository = {
  list(studentId: string) {
    return prisma.openSourceContribution.findMany({ where: { studentId }, orderBy: { createdAt: "desc" } });
  },
  create(studentId: string, input: CreateOpenSourceInput) {
    return prisma.openSourceContribution.create({ data: { studentId, ...input } });
  },
  update(studentId: string, id: string, input: Partial<CreateOpenSourceInput>) {
    return prisma.openSourceContribution.updateMany({ where: { id, studentId }, data: input });
  },
  remove(studentId: string, id: string) {
    return prisma.openSourceContribution.deleteMany({ where: { id, studentId } });
  },
  count(studentId: string) {
    return prisma.openSourceContribution.count({ where: { studentId } });
  },
  findById(id: string) {
    return prisma.openSourceContribution.findUnique({ where: { id } });
  },
  findOwned(studentId: string, id: string) {
    return prisma.openSourceContribution.findFirst({ where: { id, studentId } });
  },
  setEvidenceKey(id: string, storageKey: string) {
    return prisma.openSourceContribution.update({ where: { id }, data: { evidenceStorageKey: storageKey } });
  },
};
