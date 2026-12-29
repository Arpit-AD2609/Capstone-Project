import { prisma } from "../../../shared/database/client";
import type { CreateExperienceInput } from "@placivo/validation-schemas";

export const experienceRepository = {
  list(studentId: string) {
    return prisma.experience.findMany({ where: { studentId }, orderBy: { startDate: "desc" } });
  },
  create(studentId: string, input: CreateExperienceInput) {
    return prisma.experience.create({ data: { studentId, ...input } });
  },
  update(studentId: string, id: string, input: Partial<CreateExperienceInput>) {
    return prisma.experience.updateMany({ where: { id, studentId }, data: input });
  },
  remove(studentId: string, id: string) {
    return prisma.experience.deleteMany({ where: { id, studentId } });
  },
  count(studentId: string) {
    return prisma.experience.count({ where: { studentId } });
  },
  findById(id: string) {
    return prisma.experience.findUnique({ where: { id } });
  },
};
