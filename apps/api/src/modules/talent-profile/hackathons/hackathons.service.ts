import { NotFoundError } from "@placivo/error-definitions";
import type { CreateHackathonInput } from "@placivo/validation-schemas";
import { buildStorageKey, guessContentType } from "../../../shared/storage/storage.interface";
import { storageProvider } from "../../../shared/storage/local-provider";
import { hackathonsRepository } from "./hackathons.repository";

export const hackathonsService = {
  list: (studentId: string) => hackathonsRepository.list(studentId),
  create: (studentId: string, input: CreateHackathonInput) => hackathonsRepository.create(studentId, input),
  async update(studentId: string, id: string, input: Partial<CreateHackathonInput>) {
    const result = await hackathonsRepository.update(studentId, id, input);
    if (result.count === 0) throw new NotFoundError("Hackathon");
    return hackathonsRepository.findById(id);
  },
  async remove(studentId: string, id: string) {
    const result = await hackathonsRepository.remove(studentId, id);
    if (result.count === 0) throw new NotFoundError("Hackathon");
  },
  count: (studentId: string) => hackathonsRepository.count(studentId),

  async uploadCertificate(studentId: string, id: string, file: Express.Multer.File) {
    const hackathon = await hackathonsRepository.findOwned(studentId, id);
    if (!hackathon) throw new NotFoundError("Hackathon");

    const key = buildStorageKey("hackathon-certificates", studentId, id, file.originalname);
    await storageProvider.upload(key, file.buffer);
    return hackathonsRepository.setCertificateKey(id, key);
  },

  async downloadCertificate(studentId: string, id: string) {
    const hackathon = await hackathonsRepository.findOwned(studentId, id);
    if (!hackathon?.certificateStorageKey) throw new NotFoundError("Hackathon certificate");
    const buffer = await storageProvider.read(hackathon.certificateStorageKey);
    return { buffer, fileType: guessContentType(hackathon.certificateStorageKey) };
  },
};
