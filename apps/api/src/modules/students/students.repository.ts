import { prisma } from "../../shared/database/client";
import type { UpdateStudentProfileInput } from "@placivo/validation-schemas";

// The ONLY code that queries the `students` table, per ARCHITECTURE.md §6.3/§13.
export const studentsRepository = {
  findById(studentId: string) {
    return prisma.student.findUnique({ where: { id: studentId } });
  },

  update(studentId: string, data: UpdateStudentProfileInput) {
    return prisma.student.update({ where: { id: studentId }, data });
  },

  // Set/clear the uploaded-avatar storage key (PROFILE-002 photo upload).
  setPhotoStorageKey(studentId: string, photoStorageKey: string | null) {
    return prisma.student.update({ where: { id: studentId }, data: { photoStorageKey } });
  },

  // Used only by the academic submodule to keep the fast-lookup snapshot
  // (Student.currentCgpa / activeBacklogs) in sync when a new SemesterRecord
  // is written — called via studentsService, never a raw query from another module.
  syncAcademicSnapshot(studentId: string, currentCgpa: number | null, activeBacklogs: number) {
    return prisma.student.update({
      where: { id: studentId },
      data: { currentCgpa, activeBacklogs },
    });
  },
};
