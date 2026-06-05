import { z } from "zod";
import { apiClient } from "@/services/api-client";

export const leadSchema = z.object({
  email: z.string().email(),
  phone: z.string().optional(),
  source: z.string().optional(),
  turnstileToken: z.string().optional(),
});

export type LeadPayload = z.infer<typeof leadSchema>;

export async function subscribeLead(payload: LeadPayload) {
  const body = { ...leadSchema.parse(payload), source: payload.source ?? "website" };
  const { data } = await apiClient.post("/api/leads/subscribe", body);
  return z.object({ ok: z.boolean().default(true), message: z.string().optional() }).parse(data);
}
