import Link from "next/link";
import { PlacivoLogo } from "@/components/PlacivoLogo";
import { StudentNav } from "./_components/StudentNav";
import { TopBar } from "./_components/TopBar";

// This route group stands in for what will later be an auth-guarded student
// area (AUTH-011's middleware.ts is not built yet — see the implementation
// report). The layout/shape here is deliberately what a real guarded layout
// would look like, so wiring real auth later means adding a redirect, not
// restructuring this file.
export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 border-r border-border bg-surface md:flex md:flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-border px-5">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold tracking-tight text-foreground">
            <PlacivoLogo size={26} />
            <span>PLACIVO</span>
          </Link>
        </div>
        <StudentNav />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 bg-bg px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}
