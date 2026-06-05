import { z } from "zod";
import { apiClient } from "@/services/api-client";
import { archiveFiltersSchema, neriCardSchema, type ArchiveFilters } from "@neri/types";

const cardsResponseSchema = z.array(neriCardSchema);

export async function getTodayCards() {
  const { data } = await apiClient.get("/api/cards/today");
  return cardsResponseSchema.parse(Array.isArray(data) ? data : data.cards ?? []);
}

export async function getArchiveCards(filters: ArchiveFilters = {}) {
  const params = archiveFiltersSchema.partial().parse(filters);
  const { data } = await apiClient.get("/api/cards/archive", { params });
  return cardsResponseSchema.parse(Array.isArray(data) ? data : data.cards ?? []);
}
