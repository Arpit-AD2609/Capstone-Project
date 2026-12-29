import { apiClient } from "@/lib/api-client";
import type { JobEligibility } from "./types";

export const jobsApi = {
  // Published jobs enriched with this student's own eligibility + skill gap.
  listWithEligibility: () => apiClient.get<JobEligibility[]>("/eligibility/jobs"),
};
