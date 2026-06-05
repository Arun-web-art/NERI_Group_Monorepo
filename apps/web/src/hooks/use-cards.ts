"use client";

import { useQuery } from "@tanstack/react-query";
import { getArchiveCards, getTodayCards } from "@/services/cards-service";
import type { ArchiveFilters } from "@neri/types";

export function useTodayCards() {
  return useQuery({
    queryKey: ["cards", "today"],
    queryFn: getTodayCards,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useArchiveCards(filters: ArchiveFilters) {
  return useQuery({
    queryKey: ["cards", "archive", filters],
    queryFn: () => getArchiveCards(filters),
    staleTime: 120_000,
    retry: 1,
  });
}
