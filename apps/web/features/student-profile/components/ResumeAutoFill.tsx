"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField, SelectField } from "@/components/FormField";
import {
  SKILL_CATEGORIES,
  PROFICIENCY_LEVELS,
  EXPERIENCE_TYPES,
  EXTERNAL_PLATFORMS,
  type SkillCategory,
  type ProficiencyLevel,
  type ExperienceType,
  type ExternalPlatform,
} from "@placivo/enums-constants";
import { useResumeExtraction, useConfirmResumeExtraction, useDiscardResumeExtraction } from "../hooks";
import type {
  ConfirmResumeExtractionPayload,
  ResumeExtraction,
  ResumeExtractionCertification,
  ResumeExtractionExperience,
  ResumeExtractionExternalProfile,
  ResumeExtractionProject,
  ResumeExtractionSkill,
} from "../types";

function normalizeEnum<T extends string>(value: string | undefined, options: readonly T[], fallback: T): T {
  const upper = (value ?? "").toUpperCase().replace(/[\s-]+/g, "_");
  return (options as readonly string[]).includes(upper) ? (upper as T) : fallback;
}

// The AI extraction fills fields it didn't find with `null` (mirrors Python's
// Optional[...] = None), but the confirm schema's fields are `.optional()` —
// Zod accepts a missing key there, not an explicit `null`.
function pruneNulls<T>(value: T): T {
  if (value === null) return undefined as unknown as T;
  if (Array.isArray(value)) return value.map(pruneNulls) as unknown as T;
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, v]) => [key, pruneNulls(v)]),
    ) as T;
  }
  return value;
}

// Resumes list profile links as bare domains ("linkedin.com/in/..."); the
// confirm schema requires an absolute URL.
function normalizeUrl(value?: string | null): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function PendingExtractionReview({ resumeId, onDone }: { resumeId: string; onDone?: () => void }) {
  const extractionQuery = useResumeExtraction(resumeId);

  if (extractionQuery.isLoading) {
    return (
      <Card>
        <CardHeader title="Reading your resume with AI…" description="This takes a few seconds." />
      </Card>
    );
  }

  if (extractionQuery.isError || !extractionQuery.data) {
    return (
      <Card>
        <CardHeader
          title="Resume uploaded"
          description="Couldn't load the extracted details — you can still fill in your profile manually."
        />
        <Button variant="secondary" onClick={onDone}>
          Continue
        </Button>
      </Card>
    );
  }

  return <ExtractionReviewForm resumeId={resumeId} extraction={extractionQuery.data} onDone={onDone} />;
}

function ExtractionReviewForm({
  resumeId,
  extraction,
  onDone,
}: {
  resumeId: string;
  extraction: ResumeExtraction;
  onDone?: () => void;
}) {
  const confirm = useConfirmResumeExtraction();
  const discard = useDiscardResumeExtraction();
  const data = extraction.extractedData;

  const [fullName, setFullName] = useState(data.basicInfo.fullName ?? "");
  const [phone, setPhone] = useState(data.basicInfo.phone ?? "");
  const [location, setLocation] = useState(data.basicInfo.location ?? "");
  const [college, setCollege] = useState(data.basicInfo.college ?? "");
  const [degree, setDegree] = useState(data.basicInfo.degree ?? "");
  const [branch, setBranch] = useState(data.basicInfo.branch ?? "");
  const [graduationYear, setGraduationYear] = useState(data.basicInfo.graduationYear?.toString() ?? "");

  const [skills, setSkills] = useState(
    data.skills.map((s: ResumeExtractionSkill) => ({
      name: s.name,
      category: normalizeEnum(s.category, SKILL_CATEGORIES, "OTHER" as SkillCategory),
      proficiency: "BEGINNER" as ProficiencyLevel,
    })),
  );
  const [projects, setProjects] = useState(data.projects.map((p: ResumeExtractionProject) => ({ ...p })));
  const [experience, setExperience] = useState(
    data.experience.map((e: ResumeExtractionExperience) => ({
      ...e,
      type: normalizeEnum(e.type, EXPERIENCE_TYPES, "INTERNSHIP" as ExperienceType),
    })),
  );
  const [certifications, setCertifications] = useState(
    data.certifications.map((c: ResumeExtractionCertification) => ({ ...c })),
  );
  const [externalProfiles, setExternalProfiles] = useState(
    data.externalProfiles.map((p: ResumeExtractionExternalProfile) => ({
      ...p,
      platform: normalizeEnum(p.platform, EXTERNAL_PLATFORMS, "GITHUB" as ExternalPlatform),
    })),
  );

  function handleConfirm() {
    const payload: ConfirmResumeExtractionPayload = pruneNulls({
      basicInfo: {
        fullName: fullName || undefined,
        phone: phone || undefined,
        location: location || undefined,
        college: college || undefined,
        degree: degree || undefined,
        branch: branch || undefined,
        graduationYear: graduationYear ? Number(graduationYear) : undefined,
      },
      skills: skills.map((s) => ({ name: s.name, category: s.category, proficiency: s.proficiency })),
      projects: projects.map((p) => ({
        name: p.name,
        description: p.description,
        technologies: p.technologies,
        githubUrl: normalizeUrl(p.githubUrl),
        demoUrl: normalizeUrl(p.demoUrl),
        role: p.role,
      })),
      experience: experience.map((e) => ({
        organization: e.organization,
        role: e.role,
        type: e.type,
        description: e.description,
        technologies: e.technologies,
      })),
      certifications: certifications.map((c) => ({
        name: c.name,
        issuer: c.issuer,
        credentialId: c.credentialId,
        credentialUrl: normalizeUrl(c.credentialUrl),
      })),
      externalProfiles: externalProfiles.map((p) => ({
        platform: p.platform,
        username: p.username,
        profileUrl: normalizeUrl(p.profileUrl) ?? p.profileUrl,
      })),
    });
    confirm.mutate({ resumeId, data: payload }, { onSuccess: onDone });
  }

  return (
    <Card>
      <CardHeader
        title="Review what AI found in your resume"
        description="AI-extracted — check everything below, edit anything that's wrong, and remove anything you don't want. Nothing is saved to your profile until you confirm."
      />

      <div className="flex flex-col gap-6">
        <ReviewSection title="Personal">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <InputField label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <InputField label="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
        </ReviewSection>

        <ReviewSection title="Education">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField label="College" value={college} onChange={(e) => setCollege(e.target.value)} />
            <InputField label="Degree" value={degree} onChange={(e) => setDegree(e.target.value)} />
            <InputField label="Branch" value={branch} onChange={(e) => setBranch(e.target.value)} />
            <InputField
              label="Graduation year"
              type="number"
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
            />
          </div>
        </ReviewSection>

        {skills.length > 0 && (
          <ReviewSection title={`Skills (${skills.length})`}>
            <div className="flex flex-col gap-2">
              {skills.map((skill, i) => (
                <div key={i} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <div className="min-w-0 flex-1">
                    <InputField
                      label="Name"
                      value={skill.name}
                      onChange={(e) =>
                        setSkills((list) => list.map((s, idx) => (idx === i ? { ...s, name: e.target.value } : s)))
                      }
                    />
                  </div>
                  <div className="sm:w-44">
                    <SelectField
                      label="Category"
                      options={SKILL_CATEGORIES.map((c) => ({ value: c, label: c.replace(/_/g, " ") }))}
                      value={skill.category}
                      onChange={(e) =>
                        setSkills((list) =>
                          list.map((s, idx) => (idx === i ? { ...s, category: e.target.value as SkillCategory } : s)),
                        )
                      }
                    />
                  </div>
                  <div className="sm:w-36">
                    <SelectField
                      label="Proficiency"
                      options={PROFICIENCY_LEVELS.map((p) => ({ value: p, label: p }))}
                      value={skill.proficiency}
                      onChange={(e) =>
                        setSkills((list) =>
                          list.map((s, idx) =>
                            idx === i ? { ...s, proficiency: e.target.value as ProficiencyLevel } : s,
                          ),
                        )
                      }
                    />
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    className="shrink-0 self-start sm:self-auto"
                    onClick={() => setSkills((list) => list.filter((_, idx) => idx !== i))}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          </ReviewSection>
        )}

        {projects.length > 0 && (
          <ReviewSection title={`Projects (${projects.length})`}>
            <ReviewList
              items={projects}
              onRemove={(i) => setProjects((list) => list.filter((_, idx) => idx !== i))}
              renderLabel={(p) => p.name}
              renderMeta={(p) => p.technologies.join(", ") || p.description}
            />
          </ReviewSection>
        )}

        {experience.length > 0 && (
          <ReviewSection title={`Experience (${experience.length})`}>
            <ReviewList
              items={experience}
              onRemove={(i) => setExperience((list) => list.filter((_, idx) => idx !== i))}
              renderLabel={(e) => `${e.role} · ${e.organization}`}
              renderMeta={(e) => e.type}
            />
          </ReviewSection>
        )}

        {certifications.length > 0 && (
          <ReviewSection title={`Certifications (${certifications.length})`}>
            <ReviewList
              items={certifications}
              onRemove={(i) => setCertifications((list) => list.filter((_, idx) => idx !== i))}
              renderLabel={(c) => c.name}
              renderMeta={(c) => c.issuer}
            />
          </ReviewSection>
        )}

        {externalProfiles.length > 0 && (
          <ReviewSection title={`External profiles found (${externalProfiles.length})`}>
            <ReviewList
              items={externalProfiles}
              onRemove={(i) => setExternalProfiles((list) => list.filter((_, idx) => idx !== i))}
              renderLabel={(p) => p.platform}
              renderMeta={(p) => p.profileUrl}
            />
          </ReviewSection>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
          <Button onClick={handleConfirm} isLoading={confirm.isPending}>
            Confirm &amp; Fill My Profile
          </Button>
          <Button
            variant="ghost"
            type="button"
            isLoading={discard.isPending}
            onClick={() => discard.mutate(resumeId, { onSuccess: onDone })}
          >
            Skip — I&apos;ll fill in manually
          </Button>
        </div>
        {confirm.isError && <p className="text-sm text-danger">{(confirm.error as Error).message}</p>}
      </div>
    </Card>
  );
}

// One bordered block per category (Personal / Education / Skills / Projects /
// Experience / Certifications / External profiles) — closer to the brief's
// sectioned-cards look than one long undivided scroll, without nesting a full
// second Card (which would double up on padding/border inside this one).
function ReviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border p-4">
      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted">{title}</p>
      {children}
    </section>
  );
}

function ReviewList<T>({
  items,
  onRemove,
  renderLabel,
  renderMeta,
}: {
  items: T[];
  onRemove: (index: number) => void;
  renderLabel: (item: T) => string;
  renderMeta: (item: T) => string | undefined;
}) {
  return (
    <ul className="divide-y divide-border">
      {items.map((item, i) => (
        <li key={i} className="flex items-center justify-between gap-3 py-2">
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{renderLabel(item)}</p>
            {renderMeta(item) && <p className="truncate text-xs text-muted">{renderMeta(item)}</p>}
          </div>
          <Button size="sm" variant="ghost" type="button" className="shrink-0" onClick={() => onRemove(i)}>
            Remove
          </Button>
        </li>
      ))}
    </ul>
  );
}
