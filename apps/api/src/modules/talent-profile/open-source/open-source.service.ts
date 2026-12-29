import { NotFoundError } from "@placivo/error-definitions";
import type { CreateOpenSourceInput } from "@placivo/validation-schemas";
import { buildStorageKey, guessContentType } from "../../../shared/storage/storage.interface";
import { storageProvider } from "../../../shared/storage/local-provider";
import { openSourceRepository } from "./open-source.repository";

export const openSourceService = {
  list: (studentId: string) => openSourceRepository.list(studentId),
  create: (studentId: string, input: CreateOpenSourceInput) => openSourceRepository.create(studentId, input),
  async update(studentId: string, id: string, input: Partial<CreateOpenSourceInput>) {
    const result = await openSourceRepository.update(studentId, id, input);
    if (result.count === 0) throw new NotFoundError("Open source contribution");
    return openSourceRepository.findById(id);
  },
  async remove(studentId: string, id: string) {
    const result = await openSourceRepository.remove(studentId, id);
    if (result.count === 0) throw new NotFoundError("Open source contribution");
  },
  count: (studentId: string) => openSourceRepository.count(studentId),

  async uploadEvidence(studentId: string, id: string, file: Express.Multer.File) {
    const contribution = await openSourceRepository.findOwned(studentId, id);
    if (!contribution) throw new NotFoundError("Open source contribution");

    const key = buildStorageKey("open-source-evidence", studentId, id, file.originalname);
    await storageProvider.upload(key, file.buffer);
    return openSourceRepository.setEvidenceKey(id, key);
  },

  async downloadEvidence(studentId: string, id: string) {
    const contribution = await openSourceRepository.findOwned(studentId, id);
    if (!contribution?.evidenceStorageKey) throw new NotFoundError("Open source evidence file");
    const buffer = await storageProvider.read(contribution.evidenceStorageKey);
    return { buffer, fileType: guessContentType(contribution.evidenceStorageKey) };
  },
};
