"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { jobsApi } from "./api";
import type { JobFormInput, JobStatus } from "./types";

export function useJobs(filter?: { status?: JobStatus }) {
  return useQuery({ queryKey: ["admin", "jobs", filter ?? null], queryFn: () => jobsApi.list(filter) });
}

function invalidateJobs(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["admin", "jobs"] });
}

export function useCreateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: JobFormInput) => jobsApi.create(data),
    onSuccess: () => invalidateJobs(queryClient),
  });
}

export function useUpdateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<JobFormInput> }) => jobsApi.update(id, data),
    onSuccess: () => invalidateJobs(queryClient),
  });
}

export function usePublishJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => jobsApi.publish(id),
    onSuccess: () => invalidateJobs(queryClient),
  });
}

export function useCloseJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => jobsApi.close(id),
    onSuccess: () => invalidateJobs(queryClient),
  });
}
