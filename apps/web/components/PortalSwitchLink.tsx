import Link from "next/link";

// Generic "switch portal" link — zero domain knowledge (caller supplies
// where it goes and what it's called), used in both the student TopBar and
// the admin layout header. Stands in for what a real login would replace
// with an actual role switch/logout, per the mock-auth caveat both layouts
// already carry.
export function PortalSwitchLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
    >
      {label}
      <span aria-hidden="true">→</span>
    </Link>
  );
}
