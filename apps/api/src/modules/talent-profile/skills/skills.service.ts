import { NotFoundError } from "@placivo/error-definitions";
import type { CreateSkillInput } from "@placivo/validation-schemas";
import { skillsRepository } from "./skills.repository";

export const skillsService = {
  list: (studentId: string) => skillsRepository.list(studentId),

  create: (studentId: string, input: CreateSkillInput) => skillsRepository.create(studentId, input),

  async update(studentId: string, id: string, input: Partial<CreateSkillInput>) {
    const result = await skillsRepository.update(studentId, id, input);
    if (result.count === 0) throw new NotFoundError("Skill");
    return skillsRepository.findById(id);
  },

  async remove(studentId: string, id: string) {
    const result = await skillsRepository.remove(studentId, id);
    if (result.count === 0) throw new NotFoundError("Skill");
  },

  count: (studentId: string) => skillsRepository.count(studentId),
};
