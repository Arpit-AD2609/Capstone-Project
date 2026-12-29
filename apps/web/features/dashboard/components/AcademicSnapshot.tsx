import { Card, CardHeader } from "@/components/Card";
import { EmptyState } from "@/components/DataState";
import { BarChart } from "@/components/BarChart";
import type { DashboardSummary } from "@/features/student-profile/types";

export function AcademicSnapshot({ academic }: { academic: DashboardSummary["academic"] }) {
  if (academic.semesterCount === 0) {
    return (
      <Card>
        <CardHeader title="Academic Overview" />
        <EmptyState
          title="No academic history yet"
          description="Add your CGPA and semester history so eligibility checks can use real data."
        />
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title="Academic Overview" description={`${academic.semesterCount} semester(s) recorded`} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Stat label="Current CGPA" value={academic.currentCgpa?.toFixed(2) ?? "—"} />
        <Stat
          label="Active Backlogs"
          value={String(academic.activeBacklogs)}
          tone={academic.activeBacklogs > 0 ? "warning" : "success"}
        />
        <Stat label="Latest Semester" value={academic.latestSemester ? `Sem ${academic.latestSemester.semester}` : "—"} />
      </div>

      {academic.trend.length > 0 && (
        <div className="mt-4">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">
            CGPA &amp; SGPA by Semester
          </p>
          <BarChart
            labels={academic.trend.map((point) => `Sem ${point.semester}`)}
            series={[
              { name: "SGPA", colorVar: "--accent", values: academic.trend.map((point) => point.sgpa) },
              { name: "CGPA", colorVar: "--brand", values: academic.trend.map((point) => point.cgpa) },
            ]}
            min={0}
            max={10}
            svgClassName="w-full max-h-44"
          />
        </div>
      )}
    </Card>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "warning" | "success" }) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p
        className={
          "mt-1 text-xl font-bold " +
          (tone === "warning" ? "text-warning" : tone === "success" ? "text-success" : "text-foreground")
        }
      >
        {value}
      </p>
    </div>
  );
}
