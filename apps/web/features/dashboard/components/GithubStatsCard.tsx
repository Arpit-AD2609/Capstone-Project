"use client";

import Image from "next/image";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { CalendarHeatmap } from "@/components/CalendarHeatmap";
import { useSyncExternalProfile } from "@/features/student-profile/hooks";
import type { ExternalPlatformProfile, GithubStatistics } from "@/features/student-profile/types";

function isGithubStatistics(value: ExternalPlatformProfile["statistics"]): value is GithubStatistics {
  return !!value && "topRepos" in value;
}

export function GithubStatsCard({ profile }: { profile: ExternalPlatformProfile }) {
  const sync = useSyncExternalProfile();
  const stats = isGithubStatistics(profile.statistics) ? profile.statistics : null;

  return (
    <Card>
      <CardHeader
        title="GitHub"
        description={
          profile.lastSyncedAt
            ? `Last synced ${new Date(profile.lastSyncedAt).toLocaleString()}`
            : "Not synced yet — connect your public repos and contribution activity."
        }
        action={
          <Button size="sm" variant="secondary" isLoading={sync.isPending} onClick={() => sync.mutate("GITHUB")}>
            {stats ? "Sync now" : "Sync"}
          </Button>
        }
      />

      {sync.isError && <p className="mb-3 text-sm text-danger">{(sync.error as Error).message}</p>}

      {!stats ? (
        <p className="text-sm text-muted">
          No GitHub statistics yet.{" "}
          <a href={profile.profileUrl} target="_blank" rel="noreferrer" className="text-brand hover:underline">
            View profile
          </a>{" "}
          or hit Sync to import repos and activity.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            {stats.avatarUrl && (
              <Image
                src={stats.avatarUrl}
                alt={profile.username ?? "GitHub avatar"}
                width={48}
                height={48}
                className="rounded-full"
                unoptimized
              />
            )}
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{profile.username}</p>
              {stats.bio && <p className="truncate text-sm text-muted">{stats.bio}</p>}
              <p className="text-xs text-muted">
                {stats.publicRepos} public repos · {stats.followers} followers
              </p>
            </div>
          </div>

          {stats.topRepos.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">Popular repositories</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {stats.topRepos.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col gap-1 rounded-lg border border-border p-3 hover:bg-surface-hover"
                  >
                    <span className="truncate text-sm font-medium text-brand">{repo.name}</span>
                    {repo.description && <span className="line-clamp-2 text-xs text-muted">{repo.description}</span>}
                    <span className="flex items-center gap-3 text-xs text-muted">
                      {repo.language && <span>{repo.language}</span>}
                      <span>★ {repo.stars}</span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {stats.contributions.calendar.length > 0 ? (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
                {stats.contributions.total} contributions in the last year
              </p>
              <CalendarHeatmap
                days={stats.contributions.calendar.map((day) => ({ date: day.date, value: day.count, level: day.level }))}
                unitLabel="contribution"
              />
            </div>
          ) : (
            <p className="text-xs text-muted">
              Contribution calendar isn&apos;t available — connect a GitHub token in apps/api/.env to enable it.
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
