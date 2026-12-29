"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField, TextareaField } from "@/components/FormField";
import { Modal } from "@/components/Modal";
import { QueryState } from "@/components/DataState";
import { useProjects, useCreateProject, useUpdateProject, useDeleteProject } from "../hooks";
import type { Project } from "../types";

export function ProjectsSectionPage() {
  const query = useProjects();
  const create = useCreateProject();
  const update = useUpdateProject();
  const remove = useDeleteProject();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Project> & { technologiesText?: string }>({});

  function openForCreate() {
    setEditingId(null);
    setForm({});
    setIsOpen(true);
  }

  function openForEdit(project: Project) {
    setEditingId(project.id);
    setForm({ ...project, technologiesText: project.technologies.join(", ") });
    setIsOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) return;
    const payload = {
      name: form.name,
      description: form.description,
      githubUrl: form.githubUrl || undefined,
      demoUrl: form.demoUrl || undefined,
      role: form.role,
      technologies: (form.technologiesText ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };
    const onSuccess = () => setIsOpen(false);
    if (editingId) update.mutate({ id: editingId, data: payload }, { onSuccess });
    else create.mutate(payload, { onSuccess });
  }

  const isSaving = create.isPending || update.isPending;

  return (
    <Card>
      <CardHeader
        title="Project Portfolio"
        description="Projects feed the future Resume Builder and skill evidence."
        action={<Button size="sm" onClick={openForCreate}>+ Add Project</Button>}
      />

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        onRetry={() => query.refetch()}
        empty={{ title: "No projects yet", description: "Add your first project to start building your portfolio." }}
      >
        {(projects) => (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {projects.map((project) => (
              <li key={project.id} className="flex flex-col gap-2 rounded-lg border border-border p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 truncate font-semibold text-foreground">{project.name}</p>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openForEdit(project)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => remove.mutate(project.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
                {project.description && <p className="text-sm text-muted">{project.description}</p>}
                {project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {project.technologies.map((tech) => (
                      <span key={tech} className="rounded bg-surface-hover px-1.5 py-0.5 text-xs text-muted">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-3 text-xs">
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noreferrer" className="text-brand hover:underline">
                      GitHub
                    </a>
                  )}
                  {project.demoUrl && (
                    <a href={project.demoUrl} target="_blank" rel="noreferrer" className="text-brand hover:underline">
                      Live demo
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </QueryState>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={editingId ? "Edit Project" : "Add Project"}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="Project name"
            required
            value={form.name ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <TextareaField
            label="Description"
            value={form.description ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <InputField
            label="Technologies"
            hint="Comma-separated, e.g. React, Node.js, PostgreSQL"
            value={form.technologiesText ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, technologiesText: e.target.value }))}
          />
          <InputField
            label="GitHub URL"
            type="url"
            value={form.githubUrl ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))}
          />
          <InputField
            label="Live / demo URL"
            type="url"
            value={form.demoUrl ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, demoUrl: e.target.value }))}
          />
          <InputField
            label="Your role"
            value={form.role ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          />
          <Button type="submit" isLoading={isSaving}>
            {editingId ? "Save Changes" : "Add Project"}
          </Button>
        </form>
      </Modal>
    </Card>
  );
}
