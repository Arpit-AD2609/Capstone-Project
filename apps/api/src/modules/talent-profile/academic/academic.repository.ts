import { prisma } from "../../../shared/database/client";
import type { UpsertPriorEducationInput, UpsertSemesterRecordInput } from "@placivo/validation-schemas";

// Owns SemesterRecord + PriorEducation — TALENT-002. Re-entering the same
// semester/level updates that specific row (correction), while every other
// semester's history stays untouched — satisfies FR-200's "preserve academic
// history rather than storing only the latest CGPA" without allowing
// unbounded duplicate rows for the same semester.
export const academicRepository = {
  listSemesters(studentId: string) {
    return prisma.semesterRecord.findMany({
      where: { studentId },
      orderBy: { semester: "asc" },
    });
  },

  upsertSemester(studentId: string, input: UpsertSemesterRecordInput) {
    return prisma.semesterRecord.upsert({
      where: { studentId_semester: { studentId, semester: input.semester } },
      create: { studentId, ...input },
      update: input,
    });
  },

  deleteSemester(studentId: string, semesterId: string) {
    return prisma.semesterRecord.deleteMany({ where: { id: semesterId, studentId } });
  },

  latestSemester(studentId: string) {
    return prisma.semesterRecord.findFirst({
      where: { studentId },
      orderBy: { semester: "desc" },
    });
  },

  listPriorEducation(studentId: string) {
    return prisma.priorEducation.findMany({ where: { studentId } });
  },

  upsertPriorEducation(studentId: string, input: UpsertPriorEducationInput) {
    return prisma.priorEducation.upsert({
      where: { studentId_level: { studentId, level: input.level } },
      create: { studentId, ...input },
      update: input,
    });
  },

  deletePriorEducation(studentId: string, recordId: string) {
    return prisma.priorEducation.deleteMany({ where: { id: recordId, studentId } });
  },
};
