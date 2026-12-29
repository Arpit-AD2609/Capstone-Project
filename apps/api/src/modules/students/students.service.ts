import { NotFoundError, ValidationError } from "@placivo/error-definitions";
import type { UpdateStudentProfileInput } from "@placivo/validation-schemas";
import { buildStorageKey, guessContentType } from "../../shared/storage/storage.interface";
import { storageProvider } from "../../shared/storage/local-provider";
import { studentsRepository } from "./students.repository";

// Only image types are accepted for an avatar — the shared upload middleware
// also allows PDF/DOC for evidence files, so this narrower check is enforced
// here at the profile-photo boundary.
const AVATAR_MIME_TYPES = new Set(["image/png", "image/jpeg"]);

export const studentsService = {
  async getProfile(studentId: string) {
    const student = await studentsRepository.findById(studentId);
    if (!student) throw new NotFoundError("Student");
    return student;
  },

  async updateProfile(studentId: string, input: UpdateStudentProfileInput) {
    await studentsService.getProfile(studentId); // 404s if the caller's own row is somehow missing
    return studentsRepository.update(studentId, input);
  },

  // --- PROFILE-002: uploaded avatar --------------------------------------
  // Self-scoped: studentId always comes from the verified request, never a
  // client param (CLAUDE.md §4). Bytes go through shared/storage; only the
  // key is persisted.

  async uploadPhoto(studentId: string, file: Express.Multer.File) {
    await studentsService.getProfile(studentId);
    if (!AVATAR_MIME_TYPES.has(file.mimetype)) {
      throw new ValidationError(`Unsupported image type: ${file.mimetype}. Use PNG or JPEG.`);
    }
    const previous = await studentsRepository.findById(studentId);
    const key = buildStorageKey("avatars", studentId, "current", file.originalname);
    await storageProvider.upload(key, file.buffer);
    if (previous?.photoStorageKey && previous.photoStorageKey !== key) {
      await storageProvider.delete(previous.photoStorageKey).catch(() => undefined);
    }
    return studentsRepository.setPhotoStorageKey(studentId, key);
  },

  async getPhoto(studentId: string) {
    const student = await studentsRepository.findById(studentId);
    if (!student?.photoStorageKey) throw new NotFoundError("Profile photo");
    const buffer = await storageProvider.read(student.photoStorageKey);
    return { buffer, fileType: guessContentType(student.photoStorageKey) };
  },

  async removePhoto(studentId: string) {
    const student = await studentsRepository.findById(studentId);
    if (!student?.photoStorageKey) throw new NotFoundError("Profile photo");
    await storageProvider.delete(student.photoStorageKey).catch(() => undefined);
    return studentsRepository.setPhotoStorageKey(studentId, null);
  },

  // Exposed for the academic submodule (TALENT-002) to call — never a direct
  // repository import from outside this module, per the module-boundary rule.
  syncAcademicSnapshot(studentId: string, currentCgpa: number | null, activeBacklogs: number) {
    return studentsRepository.syncAcademicSnapshot(studentId, currentCgpa, activeBacklogs);
  },
};
