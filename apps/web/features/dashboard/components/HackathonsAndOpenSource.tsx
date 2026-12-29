"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/Card";
import { EmptyState } from "@/components/DataState";
import { ViewButton } from "@/components/ViewButton";
import { PreviewModal } from "@/components/PreviewModal";
import { apiClient } from "@/lib/api-client";
import type { DashboardSummary } from "@/features/student-profile/types";

export function HackathonsCard({ hackathons }: { hackathons: DashboardSummary["hackathons"] }) {
  const [previewId, setPreviewId] = useState<string | null>(null);
  const activeHackathon = hackathons.recent.find((h) => h.id === previewId) ?? null;

  return (
    <Card>
      <CardHeader
        title="Hackathons & Achievements"
        description={hackathons.total > 0 ? `${hackathons.total} hackathon(s)` : undefined}
        action={
          <Link href="/profile/hackathons" className="text-sm font-medium text-brand hover:underline">
            Manage
          </Link>
        }
      />
      {hackathons.total === 0 ? (
        <EmptyState title="No hackathons yet" description="Add hackathons you've participated in." />
      ) : (
        <ul className="space-y-2">
          {hackathons.recent.map((h) => (
            <li key={h.id} className="flex items-center justify-between gap-2 rounded-lg border border-border p-3">
              <div className="min-w-0">
                <p className="font-medium text-foreground">{h.name}</p>
                <p className="text-xs text-muted">{[h.organizer, h.position].filter(Boolean).join(" · ") || "—"}</p>
              </div>
              {h.certificateStorageKey && (
                <ViewButton label={`View hackathon proof: ${h.name}`} onClick={() => setPreviewId(h.id)} />
              )}
            </li>
          ))}
        </ul>
      )}

      <PreviewModal
        isOpen={activeHackathon !== null}
        onClose={() => setPreviewId(null)}
        title={activeHackathon?.name ?? "Hackathon proof"}
        fileUrl={activeHackathon ? apiClient.downloadUrl(`/profile/hackathons/${activeHackathon.id}/certificate`) : ""}
        fileTypeHint={activeHackathon?.certificateStorageKey ?? undefined}
      />
    </Card>
  );
}

export function OpenSourceCard({ openSource }: { openSource: DashboardSummary["openSource"] }) {
  return (
    <Card>
      <CardHeader
        title="Open Source"
        description={openSource.total > 0 ? `${openSource.total} contribution(s)` : undefined}
        action={
          <Link href="/profile/open-source" className="text-sm font-medium text-brand hover:underline">
            Manage
          </Link>
        }
      />
      {openSource.total === 0 ? (
        <EmptyState title="No contributions yet" description="Add pull requests or issues you've contributed." />
      ) : (
        <ul className="space-y-2">
          {openSource.recent.map((c) => (
            <li key={c.id} className="rounded-lg border border-border p-3">
              <p className="font-medium text-foreground">{c.repository}</p>
              <p className="text-xs text-muted">{c.organization ?? "Independent"}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
