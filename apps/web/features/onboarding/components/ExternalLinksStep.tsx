"use client";

import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { QueryState } from "@/components/DataState";
import { useExternalProfiles } from "@/features/student-profile/hooks";
import {
  PlatformCard,
  CodingPlatformCard,
  CODING_PLATFORMS,
} from "@/features/student-profile/components/ExternalProfilesSectionPage";

export function ExternalLinksStep({ onNext, onSkip }: { onNext: () => void; onSkip: () => void }) {
  const query = useExternalProfiles();

  return (
    <Card>
      <CardHeader
        title="Connect your professional profiles"
        description="These help PLACIVO understand your real-world technical activity. All optional."
      />

      <QueryState isLoading={query.isLoading} isError={query.isError} data={query.data} onRetry={() => query.refetch()}>
        {(profiles) => (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <PlatformCard platform="GITHUB" existing={profiles.find((p) => p.platform === "GITHUB")} />
            <PlatformCard platform="LINKEDIN" existing={profiles.find((p) => p.platform === "LINKEDIN")} />
            <CodingPlatformCard existing={profiles.find((p) => CODING_PLATFORMS.includes(p.platform))} />
          </div>
        )}
      </QueryState>

      <p className="mt-4 text-xs text-muted">More platforms coming soon.</p>

      <div className="mt-6 flex items-center gap-4 border-t border-border pt-4">
        <Button onClick={onNext}>Continue</Button>
        <button type="button" className="text-xs text-muted underline hover:text-foreground" onClick={onSkip}>
          Skip
        </button>
      </div>
    </Card>
  );
}
