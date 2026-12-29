import { apiClient } from "@/lib/api-client";
import type { Job, JobFormInput, JobStatus } from "./types";

// Thin wrapper over apps/api's /jobs endpoints — every T&P Admin job action
// goes through here, per ARCHITECTURE.md §18.
export const jobsApi = {
  list: (filter?: { status?: JobStatus }) =>
    apiClient.get<Job[]>(filter?.status ? `/jobs?status=${filter.status}` : "/jobs"),
  create: (data: JobFormInput) => apiClient.post<Job>("/jobs", data),
  update: (id: string, data: Partial<JobFormInput>) => apiClient.put<Job>(`/jobs/${id}`, data),
  publish: (id: string) => apiClient.post<Job>(`/jobs/${id}/publish`),
  close: (id: string) => apiClient.post<Job>(`/jobs/${id}/close`),
};
