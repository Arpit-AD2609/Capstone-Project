"use client";

import { Modal } from "./Modal";
import { buttonClasses } from "./Button";

function inferFileKind(hint?: string): "image" | "pdf" | "unsupported" {
  if (!hint) return "unsupported";
  const lower = hint.toLowerCase();
  if (lower.startsWith("image/")) return "image";
  if (lower === "application/pdf") return "pdf";
  const ext = lower.split(/[?#]/)[0].split(".").pop() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) return "image";
  if (ext === "pdf") return "pdf";
  return "unsupported";
}

// Generic file preview — reused for certificates, hackathon proof, and
// resumes so each doesn't build its own image/PDF viewer. `fileTypeHint` is
// either a MIME type (e.g. ResumeVersion.fileType) or a filename/storage key
// with an extension (e.g. Certification.fileStorageKey) — both resolve to
// the same image/pdf/unsupported branches below.
export function PreviewModal({
  isOpen,
  onClose,
  title,
  fileUrl,
  fileTypeHint,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  fileUrl: string;
  fileTypeHint?: string;
}) {
  const kind = inferFileKind(fileTypeHint);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidthClassName="max-w-3xl">
      {kind === "image" && (
        // eslint-disable-next-line @next/next/no-img-element -- file served by apps/api, not a static/optimizable asset
        <img src={fileUrl} alt={title} className="max-h-[75vh] w-full rounded-lg object-contain" />
      )}
      {kind === "pdf" && (
        <iframe src={fileUrl} title={title} className="h-[75vh] w-full rounded-lg border border-border" />
      )}
      {kind === "unsupported" && (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="text-sm text-muted">Preview isn&apos;t available for this file type.</p>
          <a href={fileUrl} target="_blank" rel="noreferrer" className={buttonClasses("secondary", "sm")}>
            Open file in new tab
          </a>
        </div>
      )}
    </Modal>
  );
}
