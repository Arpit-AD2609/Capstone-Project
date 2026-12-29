"use client";

import { useRef, useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField } from "@/components/FormField";
import { Modal } from "@/components/Modal";
import { QueryState } from "@/components/DataState";
import { VerificationBadge } from "@/components/Badge";
import { apiClient } from "@/lib/api-client";
import {
  useCertifications,
  useCreateCertification,
  useDeleteCertification,
  useUploadCertificationFile,
} from "../hooks";
import type { Certification } from "../types";

export function CertificationsSectionPage() {
  const query = useCertifications();
  const create = useCreateCertification();
  const remove = useDeleteCertification();
  const uploadFile = useUploadCertificationFile();
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<Partial<Certification>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.issuer) return;
    create.mutate(
      { name: form.name, issuer: form.issuer, credentialId: form.credentialId, credentialUrl: form.credentialUrl },
      { onSuccess: () => { setIsOpen(false); setForm({}); } },
    );
  }

  return (
    <Card>
      <CardHeader
        title="Certifications"
        description="Uploading a certificate does not verify it — verification is a separate, human-reviewed step."
        action={<Button size="sm" onClick={() => setIsOpen(true)}>+ Add Certification</Button>}
      />

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        onRetry={() => query.refetch()}
        empty={{ title: "No certifications yet" }}
      >
        {(items) => (
          <ul className="divide-y divide-border">
            {items.map((cert) => (
              <li key={cert.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium text-foreground">{cert.name}</p>
                    <VerificationBadge status={cert.verificationStatus} />
                  </div>
                  <p className="text-sm text-muted">{cert.issuer}</p>
                  {cert.fileStorageKey && (
                    <a
                      href={apiClient.downloadUrl(`/profile/certifications/${cert.id}/file`)}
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
                      if (file) uploadFile.mutate({ id: cert.id, file });
                    }}
                  />
                  <Button size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()}>
                    {cert.fileStorageKey ? "Replace File" : "Upload File"}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => remove.mutate(cert.id)}>
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </QueryState>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Add Certification">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="Certification name"
            required
            value={form.name ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <InputField
            label="Issuer"
            required
            value={form.issuer ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, issuer: e.target.value }))}
          />
          <InputField
            label="Credential ID"
            value={form.credentialId ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, credentialId: e.target.value }))}
          />
          <InputField
            label="Credential URL"
            type="url"
            value={form.credentialUrl ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, credentialUrl: e.target.value }))}
          />
          <Button type="submit" isLoading={create.isPending}>
            Add Certification
          </Button>
        </form>
      </Modal>
    </Card>
  );
}
