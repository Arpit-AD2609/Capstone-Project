"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { NavIcon, type NavIconName } from "@/components/NavIcons";

const NAV_ITEMS: { href: string; label: string; icon: NavIconName }[] = [
  { href: "/dashboard", label: "Dashboard", icon: "home" },
  { href: "/jobs", label: "Job Alerts", icon: "bell" },
  { href: "/profile", label: "My Profile", icon: "user" },
  { href: "/resume-builder", label: "Resume Builder", icon: "file-text" },
  { href: "/onboarding", label: "Complete Setup", icon: "sparkles" },
];

export function StudentNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="flex-1 space-y-0.5 p-3">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={clsx(
              "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
              isActive
                ? "bg-brand/10 text-brand"
                : "text-muted hover:bg-surface-hover hover:text-foreground",
            )}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-brand"
              />
            )}
            <NavIcon name={item.icon} className={isActive ? "text-brand" : undefined} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
