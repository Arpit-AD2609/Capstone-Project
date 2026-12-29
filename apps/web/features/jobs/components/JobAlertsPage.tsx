"use client";

import { Card, CardHeader } from "@/components/Card";
import { Badge } from "@/components/Badge";
import { QueryState } from "@/components/DataState";
import { useJobAlerts } from "../hooks";
import type { JobEligibility } from "../types";

export function JobAlertsPage() {
  const query = useJobAlerts();

  return (
    <Card>
      <CardHeader
        title="Job Alerts"
        description="Published placement opportunities. Eligibility and skill gap are computed automatically from your profile — never AI-guessed."
      />
      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        onRetry={() => query.refetch()}
        empty={{
          title: "No open opportunities right now",
          description: "Check back once the T&P Cell publishes a job.",
        }}
      >
        {(listings) => (
          <ul className="flex flex-col gap-4">
            {listings.map((item) => (
              <JobAlertCard key={item.job.id} item={item} />
            ))}
          </ul>
        )}
      </QueryState>
    </Card>
  );
}

function JobAlertCard({ item }: { item: JobEligibility }) {
  const { job, eligibility, skillGap } = item;

  return (
    <li className="rounded-lg border border-border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-foreground">{job.role}</p>
          <p className="text-sm text-muted">
            {job.company.name}
            {job.company.industry ? ` · ${job.company.industry}` : ""}
          </p>
        </div>
        <Badge tone={eligibility.isEligible ? "success" : "danger"}>
          {eligibility.isEligible ? "Eligible" : "Not Eligible"}
        </Badge>
      </div>

      {job.applicationDeadline && (
        <p className="mt-2 text-xs text-muted">
          Apply by {new Date(job.applicationDeadline).toLocaleDateString()}
        </p>
      )}

      {job.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{job.description}</p>}

      {eligibility.criteria.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs">
          {eligibility.criteria.map((c) => (
            <li
              key={c.label}
              className={c.satisfied ? "text-success" : "text-danger"}
            >
              <span aria-hidden="true">{c.satisfied ? "✓" : "✕"}</span> {c.label}: {c.detail}
            </li>
          ))}
        </ul>
      )}

      {(skillGap.matchedSkills.length > 0 || skillGap.missingSkills.length > 0) && (
        <div className="mt-3">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">Skill gap</p>
          <div className="flex flex-wrap gap-1.5">
            {skillGap.matchedSkills.map((skill) => (
              <span key={skill} className="rounded bg-success/10 px-1.5 py-0.5 text-xs text-success">
                {skill}
              </span>
            ))}
            {skillGap.missingSkills.map((skill) => (
              <span key={skill} className="rounded bg-danger/10 px-1.5 py-0.5 text-xs text-danger">
                Missing: {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {skillGap.missingCertifications.length > 0 && (
        <p className="mt-2 text-xs text-danger">
          Missing certifications: {skillGap.missingCertifications.join(", ")}
        </p>
      )}

      {job.applicationLink && (
        <a
          href={job.applicationLink}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block text-sm font-medium text-brand hover:underline"
        >
          View application details →
        </a>
      )}
    </li>
  );
}
