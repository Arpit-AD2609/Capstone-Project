"use client";

import { Card, CardHeader } from "@/components/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { QueryState } from "@/components/DataState";
import { BasicInfoForm } from "@/features/student-profile/components/BasicInfoForm";
import { useCompleteness } from "@/features/student-profile/hooks";
import { PROFILE_COMPLETENESS_CATEGORY_META } from "@/features/student-profile/types";

export default function ProfileOverviewPage() {
  const completeness = useCompleteness();

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader title="Basic Information" description="Your identity and academic core details." />
        <BasicInfoForm />
      </Card>

      <Card>
        <CardHeader title="Profile Completion Checklist" />
        <QueryState
          isLoading={completeness.isLoading}
          isError={completeness.isError}
          data={completeness.data}
          onRetry={() => completeness.refetch()}
        >
          {(data) => (
            <div className="flex flex-col gap-4">
              <ProgressBar value={data.overallPercentage} label="Overall" />
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {data.breakdown.map((item) => (
                  <li key={item.category} className="flex items-center gap-2 text-sm">
                    <span aria-hidden="true">{item.percentage >= 100 ? "✅" : item.percentage > 0 ? "🟡" : "⚪"}</span>
                    <span className="text-foreground">
                      {PROFILE_COMPLETENESS_CATEGORY_META[item.category]?.label ?? item.category}
                      {PROFILE_COMPLETENESS_CATEGORY_META[item.category]?.optional && (
                        <span className="text-muted"> (optional)</span>
                      )}
                    </span>
                    <span className="ml-auto text-muted">{item.percentage}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </QueryState>
      </Card>
    </div>
  );
}
