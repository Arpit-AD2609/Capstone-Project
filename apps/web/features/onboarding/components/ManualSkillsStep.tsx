"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField, SelectField } from "@/components/FormField";
import { SKILL_CATEGORIES, PROFICIENCY_LEVELS, type SkillCategory, type ProficiencyLevel } from "@placivo/enums-constants";
import { useSkills, useCreateSkill, useDeleteSkill } from "@/features/student-profile/hooks";

const CATEGORY_OPTIONS = SKILL_CATEGORIES.map((c) => ({ value: c, label: c.replace(/_/g, " ") }));
const PROFICIENCY_OPTIONS = PROFICIENCY_LEVELS.map((p) => ({ value: p, label: p }));

// A lightweight "add a skill" affordance for onboarding — not the full
// category-browsing CRUD page (/profile/skills). Same underlying hooks,
// simpler UI: one add row + a flat chip list, always skippable.
export function ManualSkillsStep({ onNext, onSkip }: { onNext: () => void; onSkip: () => void }) {
  const skillsQuery = useSkills();
  const create = useCreateSkill();
  const remove = useDeleteSkill();

  const [name, setName] = useState("");
  const [category, setCategory] = useState<SkillCategory>("LANGUAGE");
  const [proficiency, setProficiency] = useState<ProficiencyLevel>("BEGINNER");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    create.mutate({ name: name.trim(), category, proficiency }, { onSuccess: () => setName("") });
  }

  const skills = skillsQuery.data ?? [];

  return (
    <Card>
      <CardHeader
        title="Add your skills"
        description="Are there any skills you have that aren't listed in your resume?"
      />

      <form onSubmit={handleAdd} className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <InputField label="Skill name" placeholder="e.g. Python, React, Docker" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="sm:w-44">
          <SelectField
            label="Category"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory)}
          />
        </div>
        <div className="sm:w-36">
          <SelectField
            label="Proficiency"
            options={PROFICIENCY_OPTIONS}
            value={proficiency}
            onChange={(e) => setProficiency(e.target.value as ProficiencyLevel)}
          />
        </div>
        <Button type="submit" size="sm" isLoading={create.isPending}>
          Add
        </Button>
      </form>

      {skills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill.id}
              className="flex items-center gap-2 rounded-full border border-border bg-surface-hover px-3 py-1 text-sm text-foreground"
            >
              {skill.name}
              <span className="text-xs text-muted">· {skill.proficiency}</span>
              <button
                type="button"
                aria-label={`Remove ${skill.name}`}
                onClick={() => remove.mutate(skill.id)}
                className="text-muted hover:text-danger"
              >
                ✕
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="mt-6 flex items-center gap-4 border-t border-border pt-4">
        <Button onClick={onNext}>Continue</Button>
        <button type="button" className="text-xs text-muted underline hover:text-foreground" onClick={onSkip}>
          Skip for now
        </button>
      </div>
    </Card>
  );
}
