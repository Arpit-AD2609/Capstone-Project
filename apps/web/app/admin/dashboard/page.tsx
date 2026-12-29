import { AdminDashboardOverview } from "@/features/admin/dashboard/components/AdminDashboardOverview";

export default function AdminDashboardRoute() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <AdminDashboardOverview />
    </div>
  );
}
