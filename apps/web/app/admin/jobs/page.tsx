import { JobsPage } from "@/features/admin/jobs/components/JobsPage";

export default function AdminJobsRoute() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <JobsPage />
    </div>
  );
}
