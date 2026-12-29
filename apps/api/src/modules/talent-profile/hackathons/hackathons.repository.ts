import { prisma } from "../../../shared/database/client";
import type { CreateHackathonInput } from "@placivo/validation-schemas";

export const hackathonsRepository = {
  list(studentId: string) {
    return prisma.hackathon.findMany({ where: { studentId }, orderBy: { eventDate: "desc" } });
  },
  create(studentId: string, input: CreateHackathonInput) {
    return prisma.hackathon.create({ data: { studentId, ...input } });
  },
  update(studentId: string, id: string, input: Partial<CreateHackathonInput>) {
    return prisma.hackathon.updateMany({ where: { id, studentId }, data: input });
  },
  remove(studentId: string, id: string) {
    return prisma.hackathon.deleteMany({ where: { id, studentId } });
  },
  count(studentId: string) {
    return prisma.hackathon.count({ where: { studentId } });
  },
  findById(id: string) {
    return prisma.hackathon.findUnique({ where: { id } });
  },
  // Used by the certificate-upload route to confirm ownership before storing a file.
  findOwned(studentId: string, id: string) {
    return prisma.hackathon.findFirst({ where: { id, studentId } });
  },
  setCertificateKey(id: string, storageKey: string) {
    return prisma.hackathon.update({ where: { id }, data: { certificateStorageKey: storageKey } });
  },
};
