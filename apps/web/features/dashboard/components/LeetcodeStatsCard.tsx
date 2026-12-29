"use client";

import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { DonutChart } from "@/components/DonutChart";
import { CalendarHeatmap } from "@/components/CalendarHeatmap";
import { useSyncExternalProfile } from "@/features/student-profile/hooks";
import type { ExternalPlatformProfile, LeetcodeStatistics } from "@/features/student-profile/types";

function isLeetcodeStatistics(value: ExternalPlatformProfile["statistics"]): value is LeetcodeStatistics {
  return !!value && "totalSolved" in value;
}

export function LeetcodeStatsCard({ profile }: { profile: ExternalPlatformProfile }) {
  const sync = useSyncExternalProfile();
  const stats = isLeetcodeStatistics(profile.statistics) ? profile.statistics : null;

  return (
    <Card>
      <CardHeader
        title="LeetCode"
        description={
          profile.lastSyncedAt
            ? `Last synced ${new Date(profile.lastSyncedAt).toLocaleString()}`
            : "Not synced yet — import solved-problem stats by difficulty."
        }
        action={
          <Button size="sm" variant="secondary" isLoading={sync.isPending} onClick={() => sync.mutate("LEETCODE")}>
            {stats ? "Sync now" : "Sync"}
          </Button>
        }
      />

      {sync.isError && <p className="mb-3 text-sm text-danger">{(sync.error as Error).message}</p>}

      {!stats ? (
        <p className="text-sm text-muted">
          No LeetCode statistics yet.{" "}
          <a href={profile.profileUrl} target="_blank" rel="noreferrer" className="text-brand hover:underline">
            View profile
          </a>{" "}
          or hit Sync to import solved-problem counts.
        </p>
      ) : (
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-around">
          <DonutChart
            total={stats.totalQuestions}
            centerValue={`${stats.totalSolved}/${stats.totalQuestions}`}
            centerLabel="Solved"
            segments={[
              { label: "Easy", value: stats.easy.solved, colorVar: "--success" },
              { label: "Medium", value: stats.medium.solved, colorVar: "--warning" },
              { label: "Hard", value: stats.hard.solved, colorVar: "--danger" },
            ]}
          />

          <div className="flex w-full max-w-xs flex-col gap-3">
            <DifficultyBar label="Easy" solved={stats.easy.solved} total={stats.easy.total} colorVar="--success" />
            <DifficultyBar label="Medium" solved={stats.medium.solved} total={stats.medium.total} colorVar="--warning" />
            <DifficultyBar label="Hard" solved={stats.hard.solved} total={stats.hard.total} colorVar="--danger" />
            {stats.ranking !== null && (
              <p className="mt-1 text-xs text-muted">Global rank #{stats.ranking.toLocaleString()}</p>
            )}
          </div>
        </div>
      )}

      {stats && (
        <div className="mt-6 border-t border-border pt-5">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {stats.consistency.totalSubmissions} submissions in the past year
            </p>
            <p className="text-xs text-muted">
              Active days: <span className="font-medium text-foreground">{stats.consistency.activeDays}</span>
              {" · "}
              Current streak: <span className="font-medium text-foreground">{stats.consistency.currentStreak}</span>
              {" · "}
              Longest streak: <span className="font-medium text-foreground">{stats.consistency.longestStreak}</span>
            </p>
          </div>
          <CalendarHeatmap
            days={stats.consistency.calendar.map((day) => ({ date: day.date, value: day.count, level: day.level }))}
            unitLabel="submission"
          />
        </div>
      )}
    </Card>
  );
}

function DifficultyBar({
  label,
  solved,
  total,
  colorVar,
}: {
  label: string;
  solved: number;
  total: number;
  colorVar: string;
}) {
  const percentage = total > 0 ? Math.min((solved / total) * 100, 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium text-foreground">{label}</span>
        <span className="text-muted">
          {solved}/{total}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-border" role="img" aria-label={`${label}: ${solved} of ${total} solved`}>
        <div
          className="h-full rounded-full"
          style={{ width: `${percentage}%`, backgroundColor: `hsl(var(${colorVar}))` }}
        />
      </div>
    </div>
  );
}
