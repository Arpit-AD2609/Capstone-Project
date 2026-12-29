import { NotFoundError } from "@placivo/error-definitions";
import type { CreateProjectInput } from "@placivo/validation-schemas";
import { projectsRepository } from "./projects.repository";

export const projectsService = {
  list: (studentId: string) => projectsRepository.list(studentId),
  create: (studentId: string, input: CreateProjectInput) => projectsRepository.create(studentId, input),
  async update(studentId: string, id: string, input: Partial<CreateProjectInput>) {
    const result = await projectsRepository.update(studentId, id, input);
    if (result.count === 0) throw new NotFoundError("Project");
    return projectsRepository.findById(id);
  },
  async remove(studentId: string, id: string) {
    const result = await projectsRepository.remove(studentId, id);
    if (result.count === 0) throw new NotFoundError("Project");
  },
  count: (studentId: string) => projectsRepository.count(studentId),
};
