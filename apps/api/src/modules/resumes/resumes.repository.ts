import { prisma } from "../../shared/database/client";
import type { Prisma } from "@prisma/client";

export const resumesRepository = {
  list(studentId: string) {
    return prisma.resumeVersion.findMany({
      where: { studentId },
      orderBy: [{ source: "asc" }, { version: "desc" }],
      include: { extraction: { select: { status: true } } },
    });
  },
  count(studentId: string) {
    return prisma.resumeVersion.count({ where: { studentId, status: "ACTIVE" } });
  },
  async nextVersion(studentId: string): Promise<number> {
    const latest = await prisma.resumeVersion.findFirst({
      where: { studentId },
      orderBy: { version: "desc" },
      select: { version: true },
    });
    return (latest?.version ?? 0) + 1;
  },
  create(data: {
    studentId: string;
    filename: string;
    storageKey: string;
    fileType: string;
    fileSizeBytes: number;
    version: number;
  }) {
    return prisma.resumeVersion.create({ data: { ...data, source: "UPLOADED" } });
  },
  // ATS Resume Builder (RESUME-009/010) — a GENERATED version carries its
  // schema-validated content inline instead of a stored file.
  createGenerated(data: {
    studentId: string;
    filename: string;
    version: number;
    generatedContent: Prisma.InputJsonValue;
    templateId: string;
  }) {
    return prisma.resumeVersion.create({ data: { ...data, source: "GENERATED" } });
  },
  setTemplate(studentId: string, id: string, templateId: string) {
    return prisma.resumeVersion.updateMany({ where: { id, studentId }, data: { templateId } });
  },
  findOwned(studentId: string, id: string) {
    return prisma.resumeVersion.findFirst({ where: { id, studentId } });
  },
  archive(studentId: string, id: string) {
    return prisma.resumeVersion.updateMany({ where: { id, studentId }, data: { status: "ARCHIVED" } });
  },

  // RESUME-004 — the ResumeExtraction pending-confirmation model.
  createExtraction(data: {
    resumeVersionId: string;
    studentId: string;
    extractedData: Prisma.InputJsonValue;
  }) {
    return prisma.resumeExtraction.create({ data });
  },
  createFailedExtraction(data: { resumeVersionId: string; studentId: string; failureReason: string }) {
    return prisma.resumeExtraction.create({
      data: { ...data, status: "FAILED", extractedData: {} },
    });
  },
  findExtractionByResume(studentId: string, resumeVersionId: string) {
    return prisma.resumeExtraction.findFirst({ where: { studentId, resumeVersionId } });
  },
  findExtractionById(studentId: string, id: string) {
    return prisma.resumeExtraction.findFirst({ where: { studentId, id } });
  },
  updateExtractionStatus(id: string, status: "CONFIRMED" | "DISCARDED", confirmedAt?: Date) {
    return prisma.resumeExtraction.update({ where: { id }, data: { status, confirmedAt } });
  },
};
