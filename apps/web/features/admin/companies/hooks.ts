"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { companiesApi } from "./api";
import type { CompanyFormInput } from "./types";

export function useCompanies() {
  return useQuery({ queryKey: ["admin", "companies"], queryFn: companiesApi.list });
}

export function useCreateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CompanyFormInput) => companiesApi.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "companies"] }),
  });
}

export function useUpdateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CompanyFormInput> }) => companiesApi.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "companies"] }),
  });
}

export function useSetCompanyActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      isActive ? companiesApi.reactivate(id) : companiesApi.deactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "companies"] });
      // A job list row embeds its company — keep it in sync too.
      queryClient.invalidateQueries({ queryKey: ["admin", "jobs"] });
    },
  });
}
