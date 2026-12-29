"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField, TextareaField } from "@/components/FormField";
import { Modal } from "@/components/Modal";
import { QueryState } from "@/components/DataState";
import { Badge } from "@/components/Badge";
import { useCompanies, useCreateCompany, useUpdateCompany, useSetCompanyActive } from "../hooks";
import type { Company, CompanyFormInput } from "../types";

export function CompaniesPage() {
  const query = useCompanies();
  const create = useCreateCompany();
  const update = useUpdateCompany();
  const setActive = useSetCompanyActive();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CompanyFormInput>({ name: "" });

  function openForCreate() {
    setEditingId(null);
    setForm({ name: "" });
    setIsOpen(true);
  }

  function openForEdit(company: Company) {
    setEditingId(company.id);
    setForm({
      name: company.name,
      industry: company.industry ?? undefined,
      description: company.description ?? undefined,
      website: company.website ?? undefined,
      hrContactName: company.hrContactName ?? undefined,
      hrContactEmail: company.hrContactEmail ?? undefined,
      hrContactPhone: company.hrContactPhone ?? undefined,
    });
    setIsOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const onSuccess = () => setIsOpen(false);
    if (editingId) update.mutate({ id: editingId, data: form }, { onSuccess });
    else create.mutate(form, { onSuccess });
  }

  const isSaving = create.isPending || update.isPending;

  return (
    <Card>
      <CardHeader
        title="Companies"
        description="Registry of companies participating in placement drives. Deactivating a company hides it from new job creation — it's never deleted, since past jobs reference it."
        action={
          <Button size="sm" onClick={openForCreate}>
            + Add Company
          </Button>
        }
      />

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        onRetry={() => query.refetch()}
        empty={{ title: "No companies yet", description: "Add the first company to start posting jobs." }}
      >
        {(companies) => (
          <ul className="divide-y divide-border">
            {companies.map((company) => (
              <li key={company.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium text-foreground">{company.name}</p>
                    {!company.isActive && <Badge tone="neutral">Deactivated</Badge>}
                  </div>
                  <p className="truncate text-sm text-muted">
                    {[company.industry, company.hrContactEmail].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2 self-start sm:self-auto">
                  <Button size="sm" variant="secondary" onClick={() => openForEdit(company)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant={company.isActive ? "danger" : "secondary"}
                    isLoading={setActive.isPending}
                    onClick={() => setActive.mutate({ id: company.id, isActive: !company.isActive })}
                  >
                    {company.isActive ? "Deactivate" : "Reactivate"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </QueryState>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={editingId ? "Edit Company" : "Add Company"}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="Company name"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <InputField
            label="Industry"
            value={form.industry ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
          />
          <TextareaField
            label="Description"
            value={form.description ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <InputField
            label="Website"
            type="url"
            value={form.website ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
          />
          <InputField
            label="HR contact name"
            value={form.hrContactName ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, hrContactName: e.target.value }))}
          />
          <InputField
            label="HR contact email"
            type="email"
            value={form.hrContactEmail ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, hrContactEmail: e.target.value }))}
          />
          <InputField
            label="HR contact phone"
            value={form.hrContactPhone ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, hrContactPhone: e.target.value }))}
          />
          <Button type="submit" isLoading={isSaving}>
            {editingId ? "Save Changes" : "Add Company"}
          </Button>
        </form>
      </Modal>
    </Card>
  );
}
