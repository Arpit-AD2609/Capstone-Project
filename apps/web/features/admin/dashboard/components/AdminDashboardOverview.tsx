"use client";

import Link from "next/link";
import { Card, CardHeader } from "@/components/Card";
import { Skeleton } from "@/components/DataState";
import { useCompanies } from "@/features/admin/companies/hooks";
import { useJobs } from "@/features/admin/jobs/hooks";

// Aggregate view over the `companies` and `jobs` features — owns no API of
// its own, matching the `talent-profile`/dashboard orchestrator pattern of
// composing other features' hooks rather than duplicating their data.
export function AdminDashboardOverview() {
  const companies = useCompanies();
  const jobs = useJobs();

  if (companies.isLoading || jobs.isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  const companyList = companies.data ?? [];
  const jobList = jobs.data ?? [];
  const activeCompanies = companyList.filter((c) => c.isActive).length;
  const draft = jobList.filter((j) => j.status === "DRAFT").length;
  const published = jobList.filter((j) => j.status === "PUBLISHED").length;
  const closed = jobList.filter((j) => j.status === "CLOSED").length;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Active companies" value={activeCompanies} sub={`${companyList.length} total`} />
        <Stat label="Draft jobs" value={draft} />
        <Stat label="Published jobs" value={published} />
        <Stat label="Closed jobs" value={closed} />
      </div>

      <Card>
        <CardHeader title="Quick actions" />
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/companies"
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-hover"
          >
            Manage Companies
          </Link>
          <Link
            href="/admin/jobs"
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-hover"
          >
            Manage Jobs
          </Link>
        </div>
      </Card>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div className="rounded-card border border-border bg-surface p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>
      {sub && <p className="text-xs text-muted">{sub}</p>}
    </div>
  );
}
