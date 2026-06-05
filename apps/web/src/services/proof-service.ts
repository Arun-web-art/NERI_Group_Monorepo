import { z } from "zod";
import { apiClient } from "@/services/api-client";
import { proofPointSchema, proofSummarySchema } from "@neri/types";

export async function getProofSummary() {
  const { data } = await apiClient.get("/api/proof/summary");
  return proofSummarySchema.parse(data);
}

export async function getProofHistory() {
  const { data } = await apiClient.get("/api/proof/history");
  return z.array(proofPointSchema).parse(Array.isArray(data) ? data : data.history ?? []);
}
