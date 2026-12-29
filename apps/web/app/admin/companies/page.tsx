import { CompaniesPage } from "@/features/admin/companies/components/CompaniesPage";

export default function AdminCompaniesRoute() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <CompaniesPage />
    </div>
  );
}
