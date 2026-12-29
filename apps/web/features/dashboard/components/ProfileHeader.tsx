import Link from "next/link";
import { Card } from "@/components/Card";
import { ProgressRing } from "@/components/ProgressBar";
import { PencilIcon } from "@/components/PencilIcon";
import { profileApi } from "@/features/student-profile/api";
import type { DashboardSummary } from "@/features/student-profile/types";

export function ProfileHeader({ summary }: { summary: DashboardSummary }) {
  const { profile, completeness } = summary;
  const isComplete = completeness.overallPercentage >= 100;
  const photoSrc = profile.photoStorageKey ? profileApi.photoSrc() : profile.photoUrl;

  return (
    <Card className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <div
            className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-brand/10 text-xl font-bold text-brand"
            aria-hidden="true"
          >
            {photoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoSrc} alt="" className="h-full w-full object-cover" />
            ) : (
              (profile.fullName?.charAt(0) ?? "?").toUpperCase()
            )}
          </div>
          <Link
            href="/profile"
            aria-label="Edit profile photo"
            title="Edit profile photo"
            className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface text-muted shadow-sm transition-colors hover:text-brand"
          >
            <PencilIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div>
          <h1 className="text-lg font-bold text-foreground">{profile.fullName}</h1>
          {profile.bio && <p className="mt-0.5 max-w-md text-sm text-muted">{profile.bio}</p>}
        </div>
      </div>

      {!isComplete && (
        <div className="flex items-center gap-4">
          <ProgressRing value={completeness.overallPercentage} size={72} />
          <div>
            <p className="text-sm font-medium text-foreground">Profile Completion</p>
            <Link
              href="/profile"
              className="mt-1.5 inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
            >
              Edit Profile
            </Link>
          </div>
        </div>
      )}
    </Card>
  );
}
