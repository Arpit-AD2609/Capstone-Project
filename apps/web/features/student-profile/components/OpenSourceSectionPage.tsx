"use client";

import { useRef, useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField } from "@/components/FormField";
import { Modal } from "@/components/Modal";
import { QueryState } from "@/components/DataState";
import { apiClient } from "@/lib/api-client";
import { useOpenSourceContributions, useCreateOpenSource, useDeleteOpenSource, useUploadOpenSourceEvidence } from "../hooks";
import type { OpenSourceContribution } from "../types";

export function OpenSourceSectionPage() {
  const query = useOpenSourceContributions();
  const create = useCreateOpenSource();
  const remove = useDeleteOpenSource();
  const uploadEvidence = useUploadOpenSourceEvidence();
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<Partial<OpenSourceContribution>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.repository) return;
    create.mutate(
      { repository: form.repository, organization: form.organization, contributionType: form.contributionType, prLink: form.prLink },
      { onSuccess: () => { setIsOpen(false); setForm({}); } },
    );
  }

  return (
    <Card>
      <CardHeader
        title="Open Source Contributions"
        description="Optional — user-declared for now. GitHub-verified evidence linking is a future enhancement."
        action={<Button size="sm" onClick={() => setIsOpen(true)}>+ Add Contribution</Button>}
      />

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        onRetry={() => query.refetch()}
        empty={{ title: "No contributions yet" }}
      >
        {(items) => (
          <ul className="divide-y divide-border">
            {items.map((c) => (
              <li key={c.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{c.repository}</p>
                  <p className="text-sm text-muted">{[c.organization, c.contributionType].filter(Boolean).join(" · ") || "—"}</p>
                  {c.evidenceStorageKey && (
                    <a
                      href={apiClient.downloadUrl(`/profile/open-source/${c.id}/evidence`)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-brand hover:underline"
                    >
                      View evidence file
                    </a>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2 self-start sm:self-auto">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadEvidence.mutate({ id: c.id, file });
                    }}
                  />
                  <Button size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()}>
                    {c.evidenceStorageKey ? "Replace File" : "Upload Evidence"}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => remove.mutate(c.id)}>
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </QueryState>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Add Contribution">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="Repository"
            required
            placeholder="owner/repo"
            value={form.repository ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, repository: e.target.value }))}
          />
          <InputField
            label="Organization"
            value={form.organization ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
          />
          <InputField
            label="Contribution type"
            placeholder="Pull request, issue, docs, ..."
            value={form.contributionType ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, contributionType: e.target.value }))}
          />
          <InputField
            label="PR link"
            type="url"
            value={form.prLink ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, prLink: e.target.value }))}
          />
          <Button type="submit" isLoading={create.isPending}>
            Add Contribution
          </Button>
        </form>
      </Modal>
    </Card>
  );
}
