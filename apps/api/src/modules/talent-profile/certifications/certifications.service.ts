import { NotFoundError } from "@placivo/error-definitions";
import type { CreateCertificationInput } from "@placivo/validation-schemas";
import { buildStorageKey, guessContentType } from "../../../shared/storage/storage.interface";
import { storageProvider } from "../../../shared/storage/local-provider";
import { certificationsRepository } from "./certifications.repository";

export const certificationsService = {
  list: (studentId: string) => certificationsRepository.list(studentId),
  create: (studentId: string, input: CreateCertificationInput) => certificationsRepository.create(studentId, input),
  async update(studentId: string, id: string, input: Partial<CreateCertificationInput>) {
    const result = await certificationsRepository.update(studentId, id, input);
    if (result.count === 0) throw new NotFoundError("Certification");
    return certificationsRepository.findById(id);
  },
  async remove(studentId: string, id: string) {
    const result = await certificationsRepository.remove(studentId, id);
    if (result.count === 0) throw new NotFoundError("Certification");
  },
  count: (studentId: string) => certificationsRepository.count(studentId),
  countVerified: (studentId: string) => certificationsRepository.countVerified(studentId),

  async uploadFile(studentId: string, id: string, file: Express.Multer.File) {
    const certification = await certificationsRepository.findOwned(studentId, id);
    if (!certification) throw new NotFoundError("Certification");

    const key = buildStorageKey("certifications", studentId, id, file.originalname);
    await storageProvider.upload(key, file.buffer);
    return certificationsRepository.setFileKey(id, key);
  },

  async downloadFile(studentId: string, id: string) {
    const certification = await certificationsRepository.findOwned(studentId, id);
    if (!certification?.fileStorageKey) throw new NotFoundError("Certification file");
    const buffer = await storageProvider.read(certification.fileStorageKey);
    return { buffer, fileType: guessContentType(certification.fileStorageKey) };
  },
};
