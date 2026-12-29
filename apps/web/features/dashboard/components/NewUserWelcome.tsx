import Link from "next/link";
import { Card } from "@/components/Card";
import { buttonClasses } from "@/components/Button";
import { ProgressBar } from "@/components/ProgressBar";
import { PROFILE_COMPLETENESS_CATEGORY_META, type Completeness } from "@/features/student-profile/types";

// PART 5 of the brief: a new student with almost no data gets a useful
// onboarding nudge instead of a sparse, broken-looking dashboard. The
// "what's missing" list is derived from the real completeness breakdown
// (not a second, hand-maintained list) so it can't drift from what
// /profile and the onboarding completion step show.
export function NewUserWelcome({ completeness }: { completeness: Completeness }) {
  const incomplete = completeness.breakdown.filter((item) => item.percentage < 100);

  return (
    <Card className="border-brand/30 bg-brand/5">
      <h1 className="text-xl font-bold text-foreground">Welcome to PLACIVO 👋</h1>
      <p className="mt-1 text-sm text-muted">Let&apos;s build your career profile.</p>

      <ProgressBar value={completeness.overallPercentage} label="Profile completion" className="mt-5 max-w-sm" />

      <div className="mt-5">
        <Link href="/onboarding" className={buttonClasses("primary", "sm")}>
          Continue setup
        </Link>
      </div>

      {incomplete.length > 0 && (
        <>
          <p className="mt-5 text-sm font-medium text-foreground">Still missing:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {incomplete.map((item) => {
              const meta = PROFILE_COMPLETENESS_CATEGORY_META[item.category];
              return (
                <Link
                  key={item.category}
                  href={meta?.href ?? "/profile"}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-foreground transition-colors hover:border-brand hover:text-brand"
                >
                  {meta?.label ?? item.category}
                  {meta?.optional && <span className="text-muted"> (optional)</span>}
                </Link>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );
}
