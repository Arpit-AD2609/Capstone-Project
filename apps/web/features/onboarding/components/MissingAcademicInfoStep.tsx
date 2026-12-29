"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField } from "@/components/FormField";
import { useStudentProfile, useUpdateStudentProfile } from "@/features/student-profile/hooks";
import type { StudentProfile } from "@/features/student-profile/types";

type EditableField = "college" | "degree" | "branch" | "graduationYear";

const FIELD_LABELS: Record<EditableField, string> = {
  college: "College / Institute",
  degree: "Degree",
  branch: "Branch",
  graduationYear: "Graduation year",
};

// currentCgpa/activeBacklogs are never resume-derived (apps/ai's extraction
// pipeline doesn't produce them) — they're always a plain ask, never a
// "is this correct?" confirm, unlike college/degree/branch/graduationYear
// which may already be filled in from the resume review step.
export function MissingAcademicInfoStep({ onNext, onSkip }: { onNext: () => void; onSkip: () => void }) {
  const { data: profile } = useStudentProfile();
  const updateProfile = useUpdateStudentProfile();

  const [form, setForm] = useState<Partial<StudentProfile>>({});
  const [editing, setEditing] = useState<Partial<Record<EditableField, boolean>>>({});

  useEffect(() => {
    if (profile) {
      setForm({
        college: profile.college ?? "",
        degree: profile.degree ?? "",
        branch: profile.branch ?? "",
        graduationYear: profile.graduationYear ?? undefined,
        currentCgpa: profile.currentCgpa ?? undefined,
        activeBacklogs: profile.activeBacklogs ?? 0,
      });
    }
  }, [profile]);

  function handleSave() {
    updateProfile.mutate(
      {
        ...form,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
        currentCgpa: form.currentCgpa ? Number(form.currentCgpa) : undefined,
        activeBacklogs: form.activeBacklogs != null ? Number(form.activeBacklogs) : undefined,
      },
      { onSuccess: onNext },
    );
  }

  return (
    <Card>
      <CardHeader title="A few academic details" description="We use this to check eligibility for opportunities." />

      <div className="flex flex-col gap-4">
        {(Object.keys(FIELD_LABELS) as EditableField[]).map((field) => {
          const hasValue = field === "graduationYear" ? !!form[field] : !!(form[field] as string | undefined);
          const isEditing = editing[field] || !hasValue;

          if (!isEditing) {
            return (
              <div key={field} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted">{FIELD_LABELS[field]}</p>
                  <p className="text-sm font-medium text-foreground">{String(form[field])}</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => setEditing((e) => ({ ...e, [field]: true }))}>
                  Edit
                </Button>
              </div>
            );
          }

          return (
            <InputField
              key={field}
              label={FIELD_LABELS[field]}
              type={field === "graduationYear" ? "number" : "text"}
              value={(form[field] as string | number | undefined) ?? ""}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  [field]: field === "graduationYear" ? Number(e.target.value) : e.target.value,
                }))
              }
            />
          );
        })}

        <InputField
          label="Current CGPA (out of 10)"
          type="number"
          step="0.01"
          min={0}
          max={10}
          value={form.currentCgpa ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, currentCgpa: Number(e.target.value) }))}
        />
        <InputField
          label="Active backlogs"
          type="number"
          min={0}
          value={form.activeBacklogs ?? 0}
          onChange={(e) => setForm((f) => ({ ...f, activeBacklogs: Number(e.target.value) }))}
        />
      </div>

      <div className="mt-6 flex items-center gap-4 border-t border-border pt-4">
        <Button onClick={handleSave} isLoading={updateProfile.isPending}>
          Save &amp; Continue
        </Button>
        <button type="button" className="text-xs text-muted underline hover:text-foreground" onClick={onSkip}>
          Skip for now
        </button>
      </div>
      {updateProfile.isError && <p className="mt-2 text-sm text-danger">{(updateProfile.error as Error).message}</p>}
    </Card>
  );
}
