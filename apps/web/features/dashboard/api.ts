import { apiClient } from "@/lib/api-client";
import type { DashboardSummary } from "@/features/student-profile/types";

export const dashboardApi = {
  getSummary: () => apiClient.get<DashboardSummary>("/dashboard/summary"),
};
