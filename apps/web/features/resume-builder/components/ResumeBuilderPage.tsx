"use client";

import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { QueryState, EmptyState } from "@/components/DataState";
import {
  useResumes,
  useGenerateResume,
  useResumeContent,
  useSetResumeTemplate,
} from "@/features/student-profile/hooks";
import type { ResumeTemplateId } from "@/features/student-profile/types";
import { RESUME_TEMPLATES, getTemplate } from "../templates/registry";

export function ResumeBuilderPage() {
  const resumesQuery = useResumes();
  const generate = useGenerateResume();

  // The most recent AI-generated version is the one we edit/preview.
  const latestGenerated = useMemo(() => {
    const list = (resumesQuery.data ?? []).filter((r) => r.source === "GENERATED" && r.status === "ACTIVE");
    return list.sort((a, b) => b.version - a.version)[0] ?? null;
  }, [resumesQuery.data]);

  const [activeId, setActiveId] = useState<string | null>(null);
  useEffect(() => {
    if (latestGenerated && !activeId) setActiveId(latestGenerated.id);
  }, [latestGenerated, activeId]);

  function handleGenerate(templateId: ResumeTemplateId) {
    generate.mutate(templateId, { onSuccess: (resume) => setActiveId(resume.id) });
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <Card>
        <CardHeader
          title="ATS Resume Builder"
          description="Generates a one-page, ATS-friendly resume from your Talent Profile. Pick a template, preview it, and export to PDF."
        />
        <p className="rounded-lg border border-warning/30 bg-warning/5 px-3 py-2 text-xs text-muted">
          ✨ The wording is <span className="font-medium text-foreground">AI-generated</span> from your profile
          data. Review every line before sending it to a recruiter — the AI does not invent facts, but it can
          phrase things imperfectly.
        </p>

        <QueryState
          isLoading={resumesQuery.isLoading}
          isError={resumesQuery.isError}
          data={resumesQuery.data}
          onRetry={() => resumesQuery.refetch()}
        >
          {() =>
            !latestGenerated && !activeId ? (
              <div className="mt-4">
                <EmptyState
                  title="No generated resume yet"
                  description="We'll pull your education, projects, skills, experience, achievements and certifications, then rewrite them into resume bullets."
                />
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button isLoading={generate.isPending} onClick={() => handleGenerate("jake")}>
                    Generate from my profile
                  </Button>
                  {generate.isError && (
                    <p className="text-sm text-danger">{(generate.error as Error).message}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  isLoading={generate.isPending}
                  onClick={() => handleGenerate((latestGenerated?.templateId as ResumeTemplateId) ?? "jake")}
                >
                  Regenerate from latest profile
                </Button>
                {generate.isError && <p className="text-sm text-danger">{(generate.error as Error).message}</p>}
              </div>
            )
          }
        </QueryState>
      </Card>

      {activeId && <ResumeWorkspace resumeId={activeId} />}
    </div>
  );
}

function ResumeWorkspace({ resumeId }: { resumeId: string }) {
  const contentQuery = useResumeContent(resumeId);
  const setTemplate = useSetResumeTemplate();
  const [selected, setSelected] = useState<ResumeTemplateId>("jake");

  useEffect(() => {
    if (contentQuery.data?.templateId) setSelected(contentQuery.data.templateId);
  }, [contentQuery.data?.templateId]);

  function pick(id: ResumeTemplateId) {
    setSelected(id);
    setTemplate.mutate({ id: resumeId, templateId: id });
  }

  return (
    <QueryState
      isLoading={contentQuery.isLoading}
      isError={contentQuery.isError}
      data={contentQuery.data}
      onRetry={() => contentQuery.refetch()}
    >
      {(meta) => {
        const Template = getTemplate(selected).Component;
        return (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
            <Card className="h-fit">
              <CardHeader title="Templates" description="All four use the same content." />
              <div className="flex flex-col gap-2">
                {RESUME_TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => pick(t.id)}
                    aria-pressed={selected === t.id}
                    className={clsx(
                      "rounded-lg border p-3 text-left transition-colors",
                      selected === t.id
                        ? "border-brand bg-brand/10"
                        : "border-border hover:bg-surface-hover",
                    )}
                  >
                    <p className="text-sm font-semibold text-foreground">{t.name}</p>
                    <p className="mt-0.5 text-xs text-muted">{t.blurb}</p>
                  </button>
                ))}
              </div>
              <Button className="mt-4 w-full" onClick={() => window.print()}>
                Download PDF
              </Button>
              <p className="mt-2 text-xs text-muted">
                Opens your browser&apos;s print dialog — choose &ldquo;Save as PDF&rdquo;.
              </p>
            </Card>

            <div>
              <p className="mb-2 text-xs text-muted">
                Preview · {getTemplate(selected).name} · v{meta.version}
              </p>
              <div className="overflow-auto rounded-card border border-border bg-neutral-200 p-4 dark:bg-neutral-800">
                <div id="resume-print" className="mx-auto w-fit">
                  <div className="resume-sheet shadow-lg">
                    <Template resume={meta.content} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </QueryState>
  );
}
