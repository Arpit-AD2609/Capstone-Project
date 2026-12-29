"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/Card";
import { EmptyState } from "@/components/DataState";
import { ViewButton } from "@/components/ViewButton";
import { PreviewModal } from "@/components/PreviewModal";
import { profileApi } from "@/features/student-profile/api";
import type { DashboardSummary } from "@/features/student-profile/types";

function formatBytes(bytes: number | null): string {
  if (bytes == null) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ResumeSection({ resumes }: { resumes: DashboardSummary["resumes"] }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const current = resumes.current;

  return (
    <Card>
      <CardHeader
        title="Resume"
        description={resumes.total > 0 ? `${resumes.total} version(s) on file` : undefined}
        action={
          <Link href="/profile/resumes" className="text-sm font-medium text-brand hover:underline">
            Manage Resumes
          </Link>
        }
      />
      {!current ? (
        <EmptyState
          title="No resume uploaded yet"
          description="Upload your current resume so it's ready to attach to applications."
        />
      ) : (
        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{current.filename}</p>
            <p className="text-xs text-muted">
              v{current.version} · {formatBytes(current.fileSizeBytes)} ·{" "}
              {new Date(current.createdAt).toLocaleDateString()}
            </p>
          </div>
          <ViewButton label="View resume" onClick={() => setPreviewOpen(true)} />
        </div>
      )}

      <PreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={current?.filename ?? "Resume"}
        fileUrl={current ? profileApi.resumePreviewUrl(current.id) : ""}
        fileTypeHint={current?.fileType ?? undefined}
      />
    </Card>
  );
}
