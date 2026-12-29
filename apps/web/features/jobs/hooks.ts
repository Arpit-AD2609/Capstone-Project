"use client";

import { useQuery } from "@tanstack/react-query";
import { jobsApi } from "./api";

export function useJobAlerts() {
  return useQuery({ queryKey: ["job-alerts"], queryFn: jobsApi.listWithEligibility });
}
