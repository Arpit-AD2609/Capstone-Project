"use client";

import { useState } from "react";
import clsx from "clsx";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField, TextareaField, SelectField } from "@/components/FormField";
import { Modal } from "@/components/Modal";
import { QueryState } from "@/components/DataState";
import { Badge } from "@/components/Badge";
import { useCompanies } from "@/features/admin/companies/hooks";
import { useJobs, useCreateJob, usePublishJob, useCloseJob } from "../hooks";
import type { Job, JobFormInput, JobStatus } from "../types";

const STATUS_TONE: Record<JobStatus, "neutral" | "success" | "brand"> = {
  DRAFT: "neutral",
  PUBLISHED: "success",
  CLOSED: "brand",
};

const STATUS_FILTERS: { label: string; value: JobStatus | undefined }[] = [
  { label: "All", value: undefined },
  { label: "Draft", value: "DRAFT" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Closed", value: "CLOSED" },
];

const EMPTY_FORM: JobFormInput = {
  companyId: "",
  role: "",
  description: "",
  eligibleBranches: [],
  requiredSkills: [],
  requiredCertifications: [],
};

// Comma-separated tag inputs (eligibleBranches, requiredSkills, ...) are kept
// as free text in local form state and split/joined at the submit/edit
// boundary — same UX pattern as ProjectsSectionPage's `technologies` field.
type JobFormState = JobFormInput & {
  eligibleBranchesText?: string;
  requiredSkillsText?: string;
  requiredCertificationsText?: string;
};

function splitTags(text: string | undefined): string[] {
  return (text ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

export function JobsPage() {
  const [statusFilter, setStatusFilter] = useState<JobStatus | undefined>(undefined);
  const query = useJobs({ status: statusFilter });
  const companiesQuery = useCompanies();
  const create = useCreateJob();
  const publish = usePublishJob();
  const close = useCloseJob();

  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<JobFormState>(EMPTY_FORM);

  const activeCompanies = (companiesQuery.data ?? []).filter((c) => c.isActive);

  function openForCreate() {
    setForm({ ...EMPTY_FORM, companyId: activeCompanies[0]?.id ?? "" });
    setIsOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.companyId || !form.role.trim() || !form.description.trim()) return;
    const payload: JobFormInput = {
      companyId: form.companyId,
      role: form.role,
      description: form.description,
      selectionProcess: form.selectionProcess || undefined,
      applicationLink: form.applicationLink || undefined,
      applicationDeadline: form.applicationDeadline || undefined,
      eligibleBranches: splitTags(form.eligibleBranchesText),
      minCgpa: form.minCgpa,
      maxActiveBacklogs: form.maxActiveBacklogs,
      minGraduationYear: form.minGraduationYear,
      maxGraduationYear: form.maxGraduationYear,
      requiredSkills: splitTags(form.requiredSkillsText),
      requiredCertifications: splitTags(form.requiredCertificationsText),
    };
    create.mutate(payload, { onSuccess: () => setIsOpen(false) });
  }

  return (
    <Card>
      <CardHeader
        title="Jobs"
        description="Create a placement opportunity as a draft, set its eligibility criteria, then publish it. Published jobs can only be closed, not edited — see the note on job creation."
        action={
          <Button size="sm" onClick={openForCreate} disabled={activeCompanies.length === 0}>
            + Post Job
          </Button>
        }
      />

      <div className="mb-4 flex gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            onClick={() => setStatusFilter(f.value)}
            className={clsx(
              "rounded-full px-3 py-1 text-xs font-medium transition-colors",
              statusFilter === f.value
                ? "bg-brand/10 text-brand"
                : "bg-surface-hover text-muted hover:text-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {activeCompanies.length === 0 && !companiesQuery.isLoading && (
        <p className="mb-4 text-sm text-muted">Add an active company before posting a job.</p>
      )}

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        onRetry={() => query.refetch()}
        empty={{ title: "No jobs yet", description: "Post the first job opportunity." }}
      >
        {(jobs) => (
          <ul className="divide-y divide-border">
            {jobs.map((job) => (
              <JobRow
                key={job.id}
                job={job}
                onPublish={() => publish.mutate(job.id)}
                onClose={() => close.mutate(job.id)}
                isPublishing={publish.isPending}
                isClosing={close.isPending}
              />
            ))}
          </ul>
        )}
      </QueryState>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Post Job" maxWidthClassName="max-w-2xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <SelectField
            label="Company"
            required
            value={form.companyId}
            onChange={(e) => setForm((f) => ({ ...f, companyId: e.target.value }))}
            options={activeCompanies.map((c) => ({ value: c.id, label: c.name }))}
          />
          <InputField
            label="Job role"
            required
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          />
          <TextareaField
            label="Job description"
            required
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <TextareaField
            label="Selection process"
            value={form.selectionProcess ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, selectionProcess: e.target.value }))}
          />
          <InputField
            label="Official application link"
            type="url"
            value={form.applicationLink ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, applicationLink: e.target.value }))}
          />
          <InputField
            label="Application deadline"
            type="date"
            value={form.applicationDeadline ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, applicationDeadline: e.target.value }))}
          />

          <div className="border-t border-border pt-4">
            <p className="mb-3 text-sm font-medium text-foreground">
              Eligibility criteria
              <span className="ml-2 font-normal text-muted">
                — deterministic fields only; evaluating a student against these is a later module
              </span>
            </p>
            <div className="flex flex-col gap-4">
              <InputField
                label="Eligible branches"
                hint="Comma-separated, e.g. CSE, IT, CSBS"
                value={form.eligibleBranchesText ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, eligibleBranchesText: e.target.value }))}
              />
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="Minimum CGPA"
                  type="number"
                  step="0.01"
                  min={0}
                  max={10}
                  value={form.minCgpa ?? ""}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, minCgpa: e.target.value === "" ? undefined : Number(e.target.value) }))
                  }
                />
                <InputField
                  label="Max active backlogs"
                  type="number"
                  min={0}
                  value={form.maxActiveBacklogs ?? ""}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      maxActiveBacklogs: e.target.value === "" ? undefined : Number(e.target.value),
                    }))
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="Min graduation year"
                  type="number"
                  value={form.minGraduationYear ?? ""}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      minGraduationYear: e.target.value === "" ? undefined : Number(e.target.value),
                    }))
                  }
                />
                <InputField
                  label="Max graduation year"
                  type="number"
                  value={form.maxGraduationYear ?? ""}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      maxGraduationYear: e.target.value === "" ? undefined : Number(e.target.value),
                    }))
                  }
                />
              </div>
              <InputField
                label="Required skills"
                hint="Comma-separated, e.g. JavaScript, SQL"
                value={form.requiredSkillsText ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, requiredSkillsText: e.target.value }))}
              />
              <InputField
                label="Required certifications"
                hint="Comma-separated"
                value={form.requiredCertificationsText ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, requiredCertificationsText: e.target.value }))}
              />
            </div>
          </div>

          <Button type="submit" isLoading={create.isPending}>
            Save as Draft
          </Button>
        </form>
      </Modal>
    </Card>
  );
}

function JobRow({
  job,
  onPublish,
  onClose,
  isPublishing,
  isClosing,
}: {
  job: Job;
  onPublish: () => void;
  onClose: () => void;
  isPublishing: boolean;
  isClosing: boolean;
}) {
  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-medium text-foreground">{job.role}</p>
          <Badge tone={STATUS_TONE[job.status]}>{job.status}</Badge>
        </div>
        <p className="text-sm text-muted">{job.company.name}</p>
        {(job.eligibleBranches.length > 0 || job.minCgpa !== null) && (
          <p className="mt-1 text-xs text-muted">
            {[
              job.eligibleBranches.length > 0 ? job.eligibleBranches.join("/") : null,
              job.minCgpa !== null ? `CGPA ≥ ${job.minCgpa}` : null,
              job.maxActiveBacklogs !== null ? `≤ ${job.maxActiveBacklogs} backlogs` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
      </div>
      <div className="flex shrink-0 gap-2 self-start sm:self-auto">
        {job.status === "DRAFT" && (
          <Button size="sm" isLoading={isPublishing} onClick={onPublish}>
            Publish
          </Button>
        )}
        {job.status === "PUBLISHED" && (
          <Button size="sm" variant="danger" isLoading={isClosing} onClick={onClose}>
            Close
          </Button>
        )}
      </div>
    </li>
  );
}
