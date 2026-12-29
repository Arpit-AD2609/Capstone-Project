import Link from "next/link";
import { Card, CardHeader } from "@/components/Card";
import { VerificationBadge } from "@/components/Badge";
import type { ExternalPlatform } from "@placivo/enums-constants";
import type { ExternalPlatformProfile } from "@/features/student-profile/types";
import { CODING_PLATFORMS } from "@/features/student-profile/components/ExternalProfilesSectionPage";

const PLATFORM_LABEL: Record<ExternalPlatform, string> = {
  GITHUB: "GitHub",
  LINKEDIN: "LinkedIn",
  LEETCODE: "LeetCode",
  CODECHEF: "CodeChef",
  HACKERRANK: "HackerRank",
};

// One slot per GitHub/LinkedIn, plus a single "Coding Platform" slot shared
// by LeetCode/CodeChef/HackerRank — a student connects one, not all three.
export function ExternalProfilesGrid({ profiles }: { profiles: ExternalPlatformProfile[] }) {
  const github = profiles.find((p) => p.platform === "GITHUB");
  const linkedin = profiles.find((p) => p.platform === "LINKEDIN");
  const codingProfile = profiles.find((p) => CODING_PLATFORMS.includes(p.platform));

  const slots: { label: string; profile: ExternalPlatformProfile | undefined }[] = [
    { label: PLATFORM_LABEL.GITHUB, profile: github },
    { label: PLATFORM_LABEL.LINKEDIN, profile: linkedin },
    { label: codingProfile ? PLATFORM_LABEL[codingProfile.platform] : "Coding Platform", profile: codingProfile },
  ];

  return (
    <Card>
      <CardHeader
        title="Talent Profile — External Accounts"
        description="GitHub and LeetCode support live stat sync; others are manual-entry links."
        action={
          <Link href="/profile/external-profiles" className="text-sm font-medium text-brand hover:underline">
            Manage
          </Link>
        }
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {slots.map((slot) => (
          <div
            key={slot.label}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-border p-3 text-center"
          >
            <span className="text-sm font-medium text-foreground">{slot.label}</span>
            {slot.profile ? (
              <>
                <VerificationBadge status={slot.profile.verificationStatus} />
                <span className="truncate text-xs text-muted" title={slot.profile.username ?? slot.profile.profileUrl}>
                  {slot.profile.username ?? "connected"}
                </span>
              </>
            ) : (
              <span className="text-xs text-muted">Not connected</span>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
