"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField, SelectField } from "@/components/FormField";
import { Modal } from "@/components/Modal";
import { QueryState, EmptyState } from "@/components/DataState";
import {
  useAcademicHistory,
  useUpsertSemester,
  useDeleteSemester,
  useUpsertPriorEducation,
  useDeletePriorEducation,
} from "../hooks";
import type { PriorEducation, SemesterRecord } from "../types";

const PRIOR_EDUCATION_OPTIONS = [
  { value: "TENTH", label: "10th" },
  { value: "TWELFTH", label: "12th" },
  { value: "DIPLOMA", label: "Diploma" },
];

export function AcademicSectionPage() {
  const query = useAcademicHistory();

  return (
    <div className="flex flex-col gap-6">
      <SemesterSection />
      <QueryState isLoading={query.isLoading} isError={query.isError} data={query.data} onRetry={() => query.refetch()}>
        {(data) => <PriorEducationSection existing={data.priorEducation} />}
      </QueryState>
    </div>
  );
}

function SemesterSection() {
  const query = useAcademicHistory();
  const upsert = useUpsertSemester();
  const remove = useDeleteSemester();
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<Partial<SemesterRecord>>({ semester: 1 });

  function openForEdit(record?: SemesterRecord) {
    setForm(record ?? { semester: (query.data?.semesters.length ?? 0) + 1 });
    setIsOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.semester) return;
    upsert.mutate(
      {
        semester: form.semester,
        sgpa: form.sgpa ? Number(form.sgpa) : undefined,
        cgpa: form.cgpa ? Number(form.cgpa) : undefined,
        backlogCount: form.backlogCount ? Number(form.backlogCount) : 0,
      },
      { onSuccess: () => setIsOpen(false) },
    );
  }

  return (
    <Card>
      <CardHeader
        title="Semester History"
        description="Preserved per-semester — corrections update that semester only, history stays intact."
        action={
          <Button size="sm" onClick={() => openForEdit()}>
            + Add Semester
          </Button>
        }
      />
      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        onRetry={() => query.refetch()}
        empty={{ title: "No semesters added yet", description: "Add your first semester's CGPA to get started." }}
      >
        {(data) =>
          data.semesters.length === 0 ? (
            <EmptyState title="No semesters added yet" />
          ) : (
            <ul className="divide-y divide-border">
              {data.semesters.map((sem) => (
                <li key={sem.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">Semester {sem.semester}</p>
                    <p className="text-sm text-muted">
                      CGPA {sem.cgpa ?? "—"} · SGPA {sem.sgpa ?? "—"} · Backlogs {sem.backlogCount}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2 self-start sm:self-auto">
                    <Button size="sm" variant="secondary" onClick={() => openForEdit(sem)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => remove.mutate(sem.id)}>
                      Remove
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Semester Details">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="Semester number"
            type="number"
            min={1}
            max={12}
            required
            value={form.semester ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, semester: Number(e.target.value) }))}
          />
          <InputField
            label="CGPA (cumulative, out of 10)"
            type="number"
            step="0.01"
            min={0}
            max={10}
            value={form.cgpa ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, cgpa: Number(e.target.value) }))}
          />
          <InputField
            label="SGPA (this semester, out of 10)"
            type="number"
            step="0.01"
            min={0}
            max={10}
            value={form.sgpa ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, sgpa: Number(e.target.value) }))}
          />
          <InputField
            label="Active backlogs (this semester)"
            type="number"
            min={0}
            value={form.backlogCount ?? 0}
            onChange={(e) => setForm((f) => ({ ...f, backlogCount: Number(e.target.value) }))}
          />
          <Button type="submit" isLoading={upsert.isPending}>
            Save Semester
          </Button>
          {upsert.isError && <p className="text-sm text-danger">{(upsert.error as Error).message}</p>}
        </form>
      </Modal>
    </Card>
  );
}

function PriorEducationSection({ existing }: { existing: PriorEducation[] }) {
  const upsert = useUpsertPriorEducation();
  const remove = useDeletePriorEducation();
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<Partial<PriorEducation>>({ level: "TENTH" });

  function openForEdit(record?: PriorEducation) {
    setForm(record ?? { level: "TENTH" });
    setIsOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.level) return;
    upsert.mutate(
      {
        level: form.level,
        institute: form.institute,
        board: form.board,
        percentage: form.percentage ? Number(form.percentage) : undefined,
        yearOfPassing: form.yearOfPassing ? Number(form.yearOfPassing) : undefined,
      },
      { onSuccess: () => setIsOpen(false) },
    );
  }

  return (
    <Card>
      <CardHeader
        title="Prior Education (10th / 12th / Diploma)"
        action={
          <Button size="sm" onClick={() => openForEdit()}>
            + Add / Edit
          </Button>
        }
      />
      {existing.length === 0 ? (
        <EmptyState title="No prior education added yet" />
      ) : (
        <ul className="divide-y divide-border">
          {existing.map((record) => (
            <li key={record.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium text-foreground">
                  {PRIOR_EDUCATION_OPTIONS.find((o) => o.value === record.level)?.label}
                </p>
                <p className="text-sm text-muted">
                  {record.institute ?? "—"} · {record.percentage ? `${record.percentage}%` : "—"} ·{" "}
                  {record.yearOfPassing ?? "—"}
                </p>
              </div>
              <div className="flex shrink-0 gap-2 self-start sm:self-auto">
                <Button size="sm" variant="secondary" onClick={() => openForEdit(record)}>
                  Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => remove.mutate(record.id)}>
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Prior Education">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <SelectField
            label="Level"
            options={PRIOR_EDUCATION_OPTIONS}
            value={form.level}
            onChange={(e) => setForm((f) => ({ ...f, level: e.target.value as PriorEducation["level"] }))}
          />
          <InputField
            label="Institute / School"
            value={form.institute ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, institute: e.target.value }))}
          />
          <InputField
            label="Board"
            value={form.board ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, board: e.target.value }))}
          />
          <InputField
            label="Percentage"
            type="number"
            step="0.01"
            min={0}
            max={100}
            value={form.percentage ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, percentage: Number(e.target.value) }))}
          />
          <InputField
            label="Year of passing"
            type="number"
            value={form.yearOfPassing ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, yearOfPassing: Number(e.target.value) }))}
          />
          <Button type="submit" isLoading={upsert.isPending}>
            Save
          </Button>
        </form>
      </Modal>
    </Card>
  );
}
