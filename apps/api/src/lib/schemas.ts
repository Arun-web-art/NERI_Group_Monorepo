import { z } from "zod";

export const earlyAccessSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email().max(255),
  sport: z.string().trim().min(1).max(64),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  source: z.string().trim().max(64).optional(),
  turnstileToken: z.string().optional(),
  // honeypot
  website: z.string().max(0).optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email().max(255),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(10).max(5000),
  turnstileToken: z.string().optional(),
  website: z.string().max(0).optional(),
});

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  source: z.string().trim().max(64).optional(),
  turnstileToken: z.string().optional(),
  website: z.string().max(0).optional(),
});

export const analyticsSchema = z.object({
  event: z.string().trim().min(1).max(64).regex(/^[a-zA-Z0-9_.-]+$/),
  path: z.string().max(512).optional(),
  sessionId: z.string().max(64).optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
});

export type EarlyAccessInput = z.infer<typeof earlyAccessSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type NewsletterInput = z.infer<typeof newsletterSchema>;
export type AnalyticsInput = z.infer<typeof analyticsSchema>;
