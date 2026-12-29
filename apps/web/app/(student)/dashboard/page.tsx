"use client";

import { useDashboardSummary } from "@/features/dashboard/hooks";
import { QueryState } from "@/components/DataState";
import { Skeleton } from "@/components/DataState";
import { WelcomeHero } from "@/features/dashboard/components/WelcomeHero";
import { NewUserWelcome } from "@/features/dashboard/components/NewUserWelcome";
import { ProfileHeader } from "@/features/dashboard/components/ProfileHeader";
import { AcademicSnapshot } from "@/features/dashboard/components/AcademicSnapshot";
import { ExternalProfilesGrid } from "@/features/dashboard/components/ExternalProfilesGrid";
import { GithubStatsCard } from "@/features/dashboard/components/GithubStatsCard";
import { LeetcodeStatsCard } from "@/features/dashboard/components/LeetcodeStatsCard";
import { SkillsOverview } from "@/features/dashboard/components/SkillsOverview";
import { ProjectsCard, CertificationsCard } from "@/features/dashboard/components/ProjectsAndCertifications";
import { HackathonsCard, OpenSourceCard } from "@/features/dashboard/components/HackathonsAndOpenSource";
import { ResumeSection } from "@/features/dashboard/components/ResumeSection";
import { InterviewCalendarProvider } from "@/features/interview-calendar/context";
import { CalendarCard } from "@/features/interview-calendar/components/CalendarCard";
import { BookmarksCard } from "@/features/interview-calendar/components/BookmarksCard";

const NEW_USER_THRESHOLD = 25;

export default function DashboardPage() {
  const query = useDashboardSummary();

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        data={query.data}
        onRetry={() => query.refetch()}
        loadingFallback={<DashboardSkeleton />}
      >
        {(summary) =>
          summary.completeness.overallPercentage < NEW_USER_THRESHOLD ? (
            <>
              <WelcomeHero firstName={summary.profile.fullName?.split(" ")[0] ?? "there"} />
              <NewUserWelcome completeness={summary.completeness} />
              <ProfileHeader summary={summary} />
            </>
          ) : (
            <InterviewCalendarProvider>
              <WelcomeHero firstName={summary.profile.fullName?.split(" ")[0] ?? "there"} />

              {/* Left rail carries the profile + academic + accounts so it
                  matches the height of the calendar + bookmarks on the right —
                  no dead space beside a short Profile Header. */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
                <div className="flex flex-col gap-6 lg:col-span-2">
                  <ProfileHeader summary={summary} />
                  <AcademicSnapshot academic={summary.academic} />
                  <ExternalProfilesGrid profiles={summary.externalProfiles} />
                </div>
                <div className="flex flex-col gap-6">
                  <CalendarCard />
                  <BookmarksCard />
                </div>
              </div>

              {(() => {
                const github = summary.externalProfiles.find((p) => p.platform === "GITHUB");
                const leetcode = summary.externalProfiles.find((p) => p.platform === "LEETCODE");
                if (!github && !leetcode) return null;
                return (
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {github && <GithubStatsCard profile={github} />}
                    {leetcode && <LeetcodeStatsCard profile={leetcode} />}
                  </div>
                );
              })()}

              <SkillsOverview skills={summary.skills} />

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <ProjectsCard projects={summary.projects} />
                <CertificationsCard certifications={summary.certifications} />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <HackathonsCard hackathons={summary.hackathons} />
                <OpenSourceCard openSource={summary.openSource} />
              </div>

              <ResumeSection resumes={summary.resumes} />
            </InterviewCalendarProvider>
          )
        }
      </QueryState>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}
