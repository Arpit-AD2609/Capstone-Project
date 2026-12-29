import { prisma } from "../../../shared/database/client";
import type { CreateProjectInput } from "@placivo/validation-schemas";

export const projectsRepository = {
  list(studentId: string) {
    return prisma.project.findMany({ where: { studentId }, orderBy: { createdAt: "desc" } });
  },
  create(studentId: string, input: CreateProjectInput) {
    return prisma.project.create({ data: { studentId, ...input } });
  },
  update(studentId: string, id: string, input: Partial<CreateProjectInput>) {
    return prisma.project.updateMany({ where: { id, studentId }, data: input });
  },
  remove(studentId: string, id: string) {
    return prisma.project.deleteMany({ where: { id, studentId } });
  },
  count(studentId: string) {
    return prisma.project.count({ where: { studentId } });
  },
  findById(id: string) {
    return prisma.project.findUnique({ where: { id } });
  },
};
