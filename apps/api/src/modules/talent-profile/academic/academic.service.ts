import type { UpsertPriorEducationInput, UpsertSemesterRecordInput } from "@placivo/validation-schemas";
import { NotFoundError } from "@placivo/error-definitions";
import { studentsService } from "../../students";
import { academicRepository } from "./academic.repository";

export const academicService = {
  async getAcademicHistory(studentId: string) {
    const [semesters, priorEducation] = await Promise.all([
      academicRepository.listSemesters(studentId),
      academicRepository.listPriorEducation(studentId),
    ]);
    return { semesters, priorEducation };
  },

  async upsertSemester(studentId: string, input: UpsertSemesterRecordInput) {
    const record = await academicRepository.upsertSemester(studentId, input);

    // Keep the Student's fast-lookup snapshot in sync — via students'
    // public service interface only, never a direct write to `students`.
    const latest = await academicRepository.latestSemester(studentId);
    await studentsService.syncAcademicSnapshot(
      studentId,
      latest?.cgpa ?? latest?.sgpa ?? null,
      latest?.backlogCount ?? 0,
    );

    return record;
  },

  async deleteSemester(studentId: string, semesterId: string) {
    const result = await academicRepository.deleteSemester(studentId, semesterId);
    if (result.count === 0) throw new NotFoundError("Semester record");

    const latest = await academicRepository.latestSemester(studentId);
    await studentsService.syncAcademicSnapshot(
      studentId,
      latest?.cgpa ?? latest?.sgpa ?? null,
      latest?.backlogCount ?? 0,
    );
  },

  upsertPriorEducation(studentId: string, input: UpsertPriorEducationInput) {
    return academicRepository.upsertPriorEducation(studentId, input);
  },

  async deletePriorEducation(studentId: string, recordId: string) {
    const result = await academicRepository.deletePriorEducation(studentId, recordId);
    if (result.count === 0) throw new NotFoundError("Prior education record");
  },
};
