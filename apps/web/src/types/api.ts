import { z } from "zod";

export const ApiResponseSchema = z.object({
  ok: z.boolean().optional(),
  status: z.number(),
  data: z.unknown().optional(),
  error: z.string().optional(),
  duplicate: z.boolean().optional(),
});

export type ApiResult<T = unknown> = {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
  duplicate?: boolean;
};

export type EarlyAccessPayload = {
  name: string;
  email: string;
  sport: string;
  phone?: string;
  turnstileToken?: string;
  website?: string;
  source?: string;
};

export type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
  turnstileToken?: string;
  website?: string;
};

export type NewsletterPayload = {
  email: string;
  turnstileToken?: string;
  source?: string;
  website?: string;
};
