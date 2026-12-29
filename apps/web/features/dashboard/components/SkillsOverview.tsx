import Link from "next/link";
import { Card, CardHeader } from "@/components/Card";
import { EmptyState } from "@/components/DataState";
import type { DashboardSummary } from "@/features/student-profile/types";

export function SkillsOverview({ skills }: { skills: DashboardSummary["skills"] }) {
  return (
    <Card>
      <CardHeader
        title="Skills"
        description={skills.total > 0 ? `${skills.total} skill(s) added` : undefined}
        action={
          <Link href="/profile/skills" className="text-sm font-medium text-brand hover:underline">
            Manage Skills
          </Link>
        }
      />
      {skills.total === 0 ? (
        <EmptyState title="No skills added yet" description="Add languages, frameworks, and tools you know." />
      ) : (
        <div className="flex flex-wrap gap-2">
          {skills.top.map((skill) => (
            <span
              key={skill.id}
              className="rounded-full border border-border bg-surface-hover px-3 py-1 text-sm text-foreground"
            >
              {skill.name}
            </span>
          ))}
        </div>
      )}
    </Card>
  );
}
