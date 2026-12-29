"use client";

import { useStudentProfile } from "@/features/student-profile/hooks";
import { PortalSwitchLink } from "@/components/PortalSwitchLink";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Avatar } from "@/components/Avatar";

export function TopBar() {
  const { data: profile } = useStudentProfile();
  const firstName = profile?.fullName?.split(" ")[0] ?? "there";

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-surface/85 px-4 shadow-card backdrop-blur md:px-8">
      <div>
        <p className="text-sm text-muted">
          Hi, <span className="font-semibold text-foreground">{firstName}</span> 👋
        </p>
      </div>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <PortalSwitchLink href="/admin/dashboard" label="Switch to Admin" />
        <Avatar letter={firstName.charAt(0).toUpperCase()} />
      </div>
    </header>
  );
}
