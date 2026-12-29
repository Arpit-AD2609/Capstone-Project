import { prisma } from "../../../shared/database/client";
import type { CreateSkillInput } from "@placivo/validation-schemas";

export const skillsRepository = {
  list(studentId: string) {
    return prisma.skill.findMany({ where: { studentId }, orderBy: [{ category: "asc" }, { name: "asc" }] });
  },
  create(studentId: string, input: CreateSkillInput) {
    return prisma.skill.create({ data: { studentId, ...input } });
  },
  update(studentId: string, id: string, input: Partial<CreateSkillInput>) {
    return prisma.skill.updateMany({ where: { id, studentId }, data: input });
  },
  remove(studentId: string, id: string) {
    return prisma.skill.deleteMany({ where: { id, studentId } });
  },
  count(studentId: string) {
    return prisma.skill.count({ where: { studentId } });
  },
  findById(id: string) {
    return prisma.skill.findUnique({ where: { id } });
  },
};
