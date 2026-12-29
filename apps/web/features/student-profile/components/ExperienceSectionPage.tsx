"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField, SelectField, TextareaField } from "@/components/FormField";
import { Modal } from "@/components/Modal";
import { QueryState } from "@/components/DataState";
import { EXPERIENCE_TYPES } from "@placivo/enums-constants";
import { useExperience, useCreateExperience, useDeleteExperience } from "../hooks";
import type { Experience } from "../types";

const TYPE_OPTIONS = EXPERIENCE_TYPES.map((t) => ({ value: t, label: t.charAt(0) + t.slice(1).toLowerCase() }));

export function ExperienceSectionPage() {
  const query = useExperience();
  const create = useCreateExperience();
  const remove = useDeleteExperience();
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<Partial<Experience>>({ type: "INTERNSHIP" });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.organization || !form.role || !form.type) return;
    create.mutate(
      { type: form.type, organization: form.organization, role: form.role, description: form.description },
      { onSuccess: () => setIsOpen(false) },
    );
  }

  return (
    <Card>
      <CardHeader
        title="Experience"
        description="Internships, work, freelance, research, volunteering, or leadership roles."
        action={<Button size="sm" onClick={() => setIsOpen(true)}>+ Add Experience</Button>}
      />

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        onRetry={() => query.refetch()}
        empty={{ title: "No experience added yet" }}
      >
        {(items) => (
          <ul className="divide-y divide-border">
            {items.map((exp) => (
              <li key={exp.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium text-foreground">
                    {exp.role} · {exp.organization}
                  </p>
                  <p className="text-xs uppercase tracking-wide text-muted">{exp.type}</p>
                  {exp.description && <p className="mt-1 text-sm text-muted">{exp.description}</p>}
                </div>
                <Button size="sm" variant="danger" className="shrink-0 self-start sm:self-auto" onClick={() => remove.mutate(exp.id)}>
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </QueryState>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Add Experience">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <SelectField
            label="Type"
            options={TYPE_OPTIONS}
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as Experience["type"] }))}
          />
          <InputField
            label="Organization"
            required
            value={form.organization ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
          />
          <InputField
            label="Role"
            required
            value={form.role ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          />
          <TextareaField
            label="Description"
            value={form.description ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <Button type="submit" isLoading={create.isPending}>
            Add Experience
          </Button>
        </form>
      </Modal>
    </Card>
  );
}
