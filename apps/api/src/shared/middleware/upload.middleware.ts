import multer from "multer";
import { ValidationError } from "@placivo/error-definitions";

// Shared upload-validation config — used by every module that accepts a file
// (certifications, hackathon certificates, resumes), per FOUND-013 / SEC-004.
// Files are held in memory only long enough to pass to the storage
// abstraction (shared/storage) — never written to disk by this layer directly,
// and never accepted past these type/size checks before reaching a repository.
const ALLOWED_DOCUMENT_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_DOCUMENT_TYPES.has(file.mimetype)) {
      callback(new ValidationError(`Unsupported file type: ${file.mimetype}`));
      return;
    }
    callback(null, true);
  },
});
