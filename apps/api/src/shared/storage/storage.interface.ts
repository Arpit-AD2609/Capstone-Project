// FOUND-013 — file storage abstraction. Any module storing a file (resumes,
// certificates, hackathon certificates) calls this interface only; nothing
// touches `fs`/an S3 SDK directly outside `providers/`. Swapping the local
// provider for an S3-compatible one later means implementing this interface
// again and changing config — no consumer code changes, per ARCHITECTURE.md §12.
export interface StoredFile {
  key: string;
  sizeBytes: number;
}

export interface StorageProvider {
  upload(key: string, buffer: Buffer): Promise<StoredFile>;
  read(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
}

// Namespaced key convention, per ARCHITECTURE.md §12:
// {domain}/{studentId}/{entityId}/{filename}
export function buildStorageKey(domain: string, studentId: string, entityId: string, filename: string): string {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${domain}/${studentId}/${entityId}/${safeName}`;
}

const CONTENT_TYPE_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

// Certification/hackathon/open-source evidence files only persist their
// storage key (no separate content-type column) — the extension on that key
// (sanitized from the original filename in buildStorageKey) is enough to
// serve a correct Content-Type header.
export function guessContentType(storageKey: string): string {
  const extension = storageKey.split(".").pop()?.toLowerCase() ?? "";
  return CONTENT_TYPE_BY_EXTENSION[extension] ?? "application/octet-stream";
}
