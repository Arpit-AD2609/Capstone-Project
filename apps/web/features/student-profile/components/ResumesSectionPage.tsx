"use client";

import { useRef } from "react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/Card";
import { Button, buttonClasses } from "@/components/Button";
import { QueryState } from "@/components/DataState";
import { useResumes, useUploadResume, useArchiveResume } from "../hooks";
import { profileApi } from "../api";
import { PendingExtractionReview } from "./ResumeAutoFill";

function formatBytes(bytes: number | null): string {
  if (bytes == null) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ResumesSectionPage() {
  const query = useResumes();
  const upload = useUploadResume();
  const archive = useArchiveResume();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pendingReview = (query.data ?? []).find(
    (resume) => resume.status === "ACTIVE" && resume.extraction?.status === "PENDING",
  );

  return (
    <div className="flex flex-col gap-6">
      {pendingReview && <PendingExtractionReview resumeId={pendingReview.id} />}
      <ResumeVersionHistory query={query} upload={upload} archive={archive} fileInputRef={fileInputRef} />
    </div>
  );
}

function ResumeVersionHistory({
  query,
  upload,
  archive,
  fileInputRef,
}: {
  query: ReturnType<typeof useResumes>;
  upload: ReturnType<typeof useUploadResume>;
  archive: ReturnType<typeof useArchiveResume>;
  fileInputRef: React.RefObject<HTMLInputElement>;
}) {
  return (
    <Card>
      <CardHeader
        title="Resume Management"
        description="Every upload is kept as a new version — nothing is overwritten. New uploads are auto-parsed by AI; job-specific generation comes in a later module."
        action={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) upload.mutate(file);
              }}
            />
            <Button size="sm" isLoading={upload.isPending} onClick={() => fileInputRef.current?.click()}>
              + Upload Resume
            </Button>
          </>
        }
      />

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        onRetry={() => query.refetch()}
        empty={{ title: "No resumes uploaded yet", description: "Upload your current resume (PDF or DOCX)." }}
      >
        {(resumes) => (
          <ul className="divide-y divide-border">
            {resumes.map((resume) => (
              <li key={resume.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">
                    {resume.filename}{" "}
                    {resume.status === "ARCHIVED" && (
                      <span className="ml-1 text-xs font-normal text-muted">(archived)</span>
                    )}
                  </p>
                  <p className="text-xs text-muted">
                    v{resume.version} · {resume.source === "UPLOADED" ? "Uploaded" : "AI-generated"} ·{" "}
                    {formatBytes(resume.fileSizeBytes)} · {new Date(resume.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {resume.source === "GENERATED" ? (
                    <Link href="/resume-builder" className={buttonClasses("secondary", "sm")}>
                      Open in Builder
                    </Link>
                  ) : (
                    <a href={profileApi.resumeDownloadUrl(resume.id)} className={buttonClasses("secondary", "sm")}>
                      Download
                    </a>
                  )}
                  {resume.status === "ACTIVE" && (
                    <Button size="sm" variant="danger" onClick={() => archive.mutate(resume.id)}>
                      Archive
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </Card>
  );
}
