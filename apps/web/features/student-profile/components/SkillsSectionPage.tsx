"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField, SelectField } from "@/components/FormField";
import { Modal } from "@/components/Modal";
import { QueryState } from "@/components/DataState";
import { SKILL_CATEGORIES, PROFICIENCY_LEVELS } from "@placivo/enums-constants";
import { useSkills, useCreateSkill, useDeleteSkill } from "../hooks";
import type { Skill } from "../types";

const CATEGORY_OPTIONS = SKILL_CATEGORIES.map((c) => ({ value: c, label: c.replace(/_/g, " ") }));
const PROFICIENCY_OPTIONS = PROFICIENCY_LEVELS.map((p) => ({ value: p, label: p }));

export function SkillsSectionPage() {
  const query = useSkills();
  const create = useCreateSkill();
  const remove = useDeleteSkill();
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<Partial<Skill>>({ category: "LANGUAGE", proficiency: "BEGINNER" });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.category) return;
    create.mutate(
      { name: form.name, category: form.category, proficiency: form.proficiency ?? "BEGINNER" },
      {
        onSuccess: () => {
          setIsOpen(false);
          setForm({ category: "LANGUAGE", proficiency: "BEGINNER" });
        },
      },
    );
  }

  return (
    <Card>
      <CardHeader
        title="Skills"
        description="Programming languages, frameworks, databases, and more."
        action={<Button size="sm" onClick={() => setIsOpen(true)}>+ Add Skill</Button>}
      />

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        onRetry={() => query.refetch()}
        empty={{ title: "No skills yet", description: "Add your first skill — languages, frameworks, tools, anything." }}
      >
        {(skills) => (
          <div className="space-y-4">
            {SKILL_CATEGORIES.filter((cat) => skills.some((s) => s.category === cat)).map((category) => (
              <div key={category}>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted">
                  {category.replace(/_/g, " ")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {skills
                    .filter((s) => s.category === category)
                    .map((skill) => (
                      <span
                        key={skill.id}
                        className="group flex items-center gap-2 rounded-full border border-border bg-surface-hover px-3 py-1 text-sm text-foreground"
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
              </div>
            ))}
          </div>
        )}
      </QueryState>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Add Skill">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="Skill name"
            required
            placeholder="e.g. Python, React, Docker"
            value={form.name ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <SelectField
            label="Category"
            options={CATEGORY_OPTIONS}
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as Skill["category"] }))}
          />
          <SelectField
            label="Proficiency"
            options={PROFICIENCY_OPTIONS}
            value={form.proficiency}
            onChange={(e) => setForm((f) => ({ ...f, proficiency: e.target.value as Skill["proficiency"] }))}
          />
          <Button type="submit" isLoading={create.isPending}>
            Add Skill
          </Button>
          {create.isError && <p className="text-sm text-danger">{(create.error as Error).message}</p>}
        </form>
      </Modal>
    </Card>
  );
}
