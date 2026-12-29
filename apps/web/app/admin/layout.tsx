import Link from "next/link";
import { AdminNav } from "./_components/AdminNav";
import { PortalSwitchLink } from "@/components/PortalSwitchLink";
import { PlacivoLogo } from "@/components/PlacivoLogo";
import { Avatar } from "@/components/Avatar";

// Mirrors app/(student)/layout.tsx's shape and its "stands in for a real
// auth-guarded area" caveat — this is the T&P Admin portal counterpart,
// gated only by mockAdminMiddleware server-side (no real login yet). A real
// `/admin/*` path segment is used instead of a `(admin)` route group because
// both portals would otherwise resolve the same `/dashboard` URL.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 border-r border-border bg-surface md:flex md:flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-border px-5">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2 font-bold tracking-tight text-foreground"
          >
            <PlacivoLogo size={26} />
            <span>PLACIVO Admin</span>
          </Link>
        </div>
        <AdminNav />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-surface/85 px-4 shadow-card backdrop-blur md:px-8">
          <p className="text-sm text-muted">
            T&amp;P Admin <span className="font-semibold text-foreground">Console</span>
          </p>
          <div className="flex items-center gap-3">
            <PortalSwitchLink href="/dashboard" label="Switch to Student" />
            <Avatar letter="A" />
          </div>
        </header>
        <main className="flex-1 bg-bg px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}
