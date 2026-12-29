import { apiClient } from "@/lib/api-client";
import type { Company, CompanyFormInput } from "./types";

// Thin wrapper over apps/api's /companies endpoints — every T&P Admin
// company action goes through here, per ARCHITECTURE.md §18.
export const companiesApi = {
  list: () => apiClient.get<Company[]>("/companies"),
  create: (data: CompanyFormInput) => apiClient.post<Company>("/companies", data),
  update: (id: string, data: Partial<CompanyFormInput>) => apiClient.put<Company>(`/companies/${id}`, data),
  deactivate: (id: string) => apiClient.post<Company>(`/companies/${id}/deactivate`),
  reactivate: (id: string) => apiClient.post<Company>(`/companies/${id}/reactivate`),
};
