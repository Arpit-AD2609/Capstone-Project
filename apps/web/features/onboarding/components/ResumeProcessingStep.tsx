"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { useUploadResume, useResumeExtraction } from "@/features/student-profile/hooks";
import type { ResumeVersion } from "@/features/student-profile/types";

const CHECKLIST_LABELS = [
  "Resume uploaded",
  "Reading resume",
  "Extracting profile information",
  "Building your profile",
] as const;

// Resume upload + AI extraction happen inside one request/response cycle
// (apps/api's resumes.service.ts awaits extraction before responding) — the
// backend has no intermediate milestones to report. This checklist is
// therefore a time-staged animation during the upload, not independently
// confirmed progress; it's built that way deliberately rather than faking a
// finer-grained signal the API doesn't actually emit.
export function ResumeProcessingStep({
  file,
  onSuccess,
  onFailedSkip,
  onRetry,
}: {
  file: File;
  onSuccess: (resume: ResumeVersion) => void;
  onFailedSkip: () => void;
  onRetry: () => void;
}) {
  const upload = useUploadResume();
  const hasStartedRef = useRef(false);
  const [stageIndex, setStageIndex] = useState(0);

  // Guarded by a ref, not just an empty dependency array — React 18
  // StrictMode double-invokes effects in dev, which would otherwise fire
  // two uploads (and create two resume versions) for one file.
  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    upload.mutate(file);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!upload.isPending) return;
    const interval = setInterval(() => {
      setStageIndex((i) => Math.min(i + 1, CHECKLIST_LABELS.length - 2));
    }, 1100);
    return () => clearInterval(interval);
  }, [upload.isPending]);

  useEffect(() => {
    if (upload.isSuccess && upload.data.extraction?.status === "PENDING") {
      setStageIndex(CHECKLIST_LABELS.length - 1);
      onSuccess(upload.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upload.isSuccess, upload.data]);

  const failed = upload.isError || (upload.isSuccess && upload.data.extraction?.status !== "PENDING");
  const extractionQuery = useResumeExtraction(
    upload.isSuccess && upload.data.extraction?.status === "FAILED" ? upload.data.id : null,
  );

  if (failed) {
    const message = upload.isError
      ? (upload.error as Error).message
      : (extractionQuery.data?.failureReason ?? "We couldn't auto-read this file.");

    return (
      <Card>
        <CardHeader title="Resume uploaded" description="We couldn't finish reading it automatically." />
        <ProcessingChecklist stageIndex={stageIndex} failed />
        <p className="mt-3 text-sm text-danger">{message}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button onClick={onRetry}>Try again</Button>
          <Button variant="secondary" onClick={onFailedSkip}>
            Continue without resume
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title="Analyzing your resume…" description="This may take a few moments." />
      <ProcessingChecklist stageIndex={stageIndex} />
    </Card>
  );
}

function ProcessingChecklist({ stageIndex, failed }: { stageIndex: number; failed?: boolean }) {
  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {CHECKLIST_LABELS.map((label, i) => {
        const isFailedHere = failed && i === stageIndex;
        const icon = isFailedHere ? "✗" : i < stageIndex ? "✓" : i === stageIndex ? "●" : "○";
        return (
          <li
            key={label}
            className={
              isFailedHere
                ? "text-danger"
                : i <= stageIndex
                  ? "text-foreground"
                  : "text-muted"
            }
          >
            <span aria-hidden="true" className="mr-2">
              {icon}
            </span>
            {label}
          </li>
        );
      })}
    </ul>
  );
}
