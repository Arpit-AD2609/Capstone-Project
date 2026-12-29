import { NotFoundError } from "@placivo/error-definitions";
import type { CreateExperienceInput } from "@placivo/validation-schemas";
import { experienceRepository } from "./experience.repository";

export const experienceService = {
  list: (studentId: string) => experienceRepository.list(studentId),
  create: (studentId: string, input: CreateExperienceInput) => experienceRepository.create(studentId, input),
  async update(studentId: string, id: string, input: Partial<CreateExperienceInput>) {
    const result = await experienceRepository.update(studentId, id, input);
    if (result.count === 0) throw new NotFoundError("Experience");
    return experienceRepository.findById(id);
  },
  async remove(studentId: string, id: string) {
    const result = await experienceRepository.remove(studentId, id);
    if (result.count === 0) throw new NotFoundError("Experience");
  },
  count: (studentId: string) => experienceRepository.count(studentId),
};
