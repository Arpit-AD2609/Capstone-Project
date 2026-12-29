"use client";

import { useRef, useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField } from "@/components/FormField";
import { Modal } from "@/components/Modal";
import { QueryState } from "@/components/DataState";
import { apiClient } from "@/lib/api-client";
import { useHackathons, useCreateHackathon, useDeleteHackathon, useUploadHackathonCertificate } from "../hooks";
import type { Hackathon } from "../types";

export function HackathonsSectionPage() {
  const query = useHackathons();
  const create = useCreateHackathon();
  const remove = useDeleteHackathon();
  const uploadCertificate = useUploadHackathonCertificate();
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<Partial<Hackathon>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) return;
    create.mutate(
      { name: form.name, organizer: form.organizer, position: form.position, teamName: form.teamName, projectName: form.projectName },
      { onSuccess: () => { setIsOpen(false); setForm({}); } },
    );
  }

  return (
    <Card>
      <CardHeader
        title="Hackathons"
        description="Uploading a certificate does not verify it — verification is a separate, human-reviewed step."
        action={<Button size="sm" onClick={() => setIsOpen(true)}>+ Add Hackathon</Button>}
      />

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        onRetry={() => query.refetch()}
        empty={{ title: "No hackathons yet" }}
      >
        {(items) => (
          <ul className="divide-y divide-border">
            {items.map((h) => (
              <li key={h.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{h.name}</p>
                  <p className="text-sm text-muted">
                    {[h.organizer, h.position, h.teamName].filter(Boolean).join(" · ") || "—"}
                  </p>
                  {h.certificateStorageKey && (
                    <a
                      href={apiClient.downloadUrl(`/profile/hackathons/${h.id}/certificate`)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-brand hover:underline"
                    >
                      View certificate file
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
                      if (file) uploadCertificate.mutate({ id: h.id, file });
                    }}
                  />
                  <Button size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()}>
                    {h.certificateStorageKey ? "Replace File" : "Upload Certificate"}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => remove.mutate(h.id)}>
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </QueryState>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Add Hackathon">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="Hackathon name"
            required
            value={form.name ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <InputField
            label="Organizer"
            value={form.organizer ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, organizer: e.target.value }))}
          />
          <InputField
            label="Position / rank"
            value={form.position ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
          />
          <InputField
            label="Team name"
            value={form.teamName ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, teamName: e.target.value }))}
          />
          <InputField
            label="Project name"
            value={form.projectName ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, projectName: e.target.value }))}
          />
          <Button type="submit" isLoading={create.isPending}>
            Add Hackathon
          </Button>
        </form>
      </Modal>
    </Card>
  );
}
