"use client";

import { create } from "zustand";
import type { ArchiveFilters } from "@neri/types";

type FilterState = {
  archiveFilters: ArchiveFilters;
  setArchiveFilters: (filters: ArchiveFilters) => void;
  resetArchiveFilters: () => void;
};

export const useFilterStore = create<FilterState>((set) => ({
  archiveFilters: {},
  setArchiveFilters: (filters) => set({ archiveFilters: filters }),
  resetArchiveFilters: () => set({ archiveFilters: {} }),
}));
