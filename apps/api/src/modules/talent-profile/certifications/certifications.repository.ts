import { prisma } from "../../../shared/database/client";
import type { CreateCertificationInput } from "@placivo/validation-schemas";

export const certificationsRepository = {
  list(studentId: string) {
    return prisma.certification.findMany({ where: { studentId }, orderBy: { createdAt: "desc" } });
  },
  create(studentId: string, input: CreateCertificationInput) {
    // Insert-time default is UNVERIFIED at the schema level — there is no
    // parameter here that could set verificationStatus to VERIFIED; that is
    // a hard rule from PROJECT_SPECIFICATION.md FR-207, not just a default.
    return prisma.certification.create({ data: { studentId, ...input } });
  },
  update(studentId: string, id: string, input: Partial<CreateCertificationInput>) {
    return prisma.certification.updateMany({ where: { id, studentId }, data: input });
  },
  remove(studentId: string, id: string) {
    return prisma.certification.deleteMany({ where: { id, studentId } });
  },
  count(studentId: string) {
    return prisma.certification.count({ where: { studentId } });
  },
  countVerified(studentId: string) {
    return prisma.certification.count({ where: { studentId, verificationStatus: "VERIFIED" } });
  },
  findById(id: string) {
    return prisma.certification.findUnique({ where: { id } });
  },
  findOwned(studentId: string, id: string) {
    return prisma.certification.findFirst({ where: { id, studentId } });
  },
  setFileKey(id: string, storageKey: string) {
    // Uploading a file never changes verificationStatus — enforced by only
    // touching fileStorageKey here, per FR-207 ("uploading a file never sets
    // it to VERIFIED"). Verification is a future T&P Admin action (EVID-006).
    return prisma.certification.update({ where: { id }, data: { fileStorageKey: storageKey } });
  },
};
