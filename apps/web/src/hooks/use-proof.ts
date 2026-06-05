"use client";

import { useQuery } from "@tanstack/react-query";
import { getProofHistory, getProofSummary } from "@/services/proof-service";

export function useProofSummary() {
  return useQuery({
    queryKey: ["proof", "summary"],
    queryFn: getProofSummary,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useProofHistory() {
  return useQuery({
    queryKey: ["proof", "history"],
    queryFn: getProofHistory,
    staleTime: 180_000,
    retry: 1,
  });
}
