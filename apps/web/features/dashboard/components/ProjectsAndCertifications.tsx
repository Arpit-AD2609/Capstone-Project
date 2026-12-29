"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/Card";
import { EmptyState } from "@/components/DataState";
import { VerificationBadge } from "@/components/Badge";
import { ViewButton } from "@/components/ViewButton";
import { PreviewModal } from "@/components/PreviewModal";
import { apiClient } from "@/lib/api-client";
import type { DashboardSummary } from "@/features/student-profile/types";

export function ProjectsCard({ projects }: { projects: DashboardSummary["projects"] }) {
  return (
    <Card>
      <CardHeader
        title="Project Portfolio"
        description={projects.total > 0 ? `${projects.total} project(s)` : undefined}
        action={
          <Link href="/profile/projects" className="text-sm font-medium text-brand hover:underline">
            View All
          </Link>
        }
      />
      {projects.total === 0 ? (
        <EmptyState title="No projects yet" description="Showcase what you've built — it feeds your resume later." />
      ) : (
        <ul className="space-y-3">
          {projects.recent.map((project) => (
            <li key={project.id} className="rounded-lg border border-border p-3">
              <p className="font-medium text-foreground">{project.name}</p>
              {project.description && (
                <p className="mt-0.5 line-clamp-2 text-sm text-muted">{project.description}</p>
              )}
              {project.technologies.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {project.technologies.slice(0, 4).map((tech) => (
                    <span key={tech} className="rounded bg-surface-hover px-1.5 py-0.5 text-xs text-muted">
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function CertificationsCard({ certifications }: { certifications: DashboardSummary["certifications"] }) {
  const [previewId, setPreviewId] = useState<string | null>(null);
  const activeCert = certifications.recent.find((cert) => cert.id === previewId) ?? null;

  return (
    <Card>
      <CardHeader
        title="Certifications"
        description={
          certifications.total > 0 ? `${certifications.total} total · ${certifications.verified} verified` : undefined
        }
        action={
          <Link href="/profile/certifications" className="text-sm font-medium text-brand hover:underline">
            Manage
          </Link>
        }
      />
      {certifications.total === 0 ? (
        <EmptyState title="No certifications yet" description="Upload certificates as you earn them." />
      ) : (
        <ul className="space-y-2">
          {certifications.recent.map((cert) => (
            <li key={cert.id} className="flex items-center justify-between gap-2 rounded-lg border border-border p-3">
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{cert.name}</p>
                <p className="truncate text-xs text-muted">{cert.issuer}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <VerificationBadge status={cert.verificationStatus} />
                {cert.fileStorageKey && (
                  <ViewButton label={`View certificate: ${cert.name}`} onClick={() => setPreviewId(cert.id)} />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <PreviewModal
        isOpen={activeCert !== null}
        onClose={() => setPreviewId(null)}
        title={activeCert?.name ?? "Certificate"}
        fileUrl={activeCert ? apiClient.downloadUrl(`/profile/certifications/${activeCert.id}/file`) : ""}
        fileTypeHint={activeCert?.fileStorageKey ?? undefined}
      />
    </Card>
  );
}
