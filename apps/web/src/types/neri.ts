import { z } from "zod";

export const resultStatusSchema = z.enum(["Pending", "Win", "Loss", "Push"]);

export const neriCardSchema = z.object({
  id: z.string(),
  sport: z.string(),
  league: z.string().optional(),
  matchup: z.string(),
  pick: z.string(),
  odds: z.string(),
  confidence: z.number().min(0).max(100),
  units: z.number(),
  timestamp: z.string(),
  status: resultStatusSchema,
  rationale: z.string().optional(),
});

export const performanceMetricSchema = z.object({
  label: z.string(),
  record: z.string(),
  units: z.number(),
  roi: z.number().optional(),
});

export const proofSummarySchema = z.object({
  today: performanceMetricSchema,
  week: performanceMetricSchema,
  month: performanceMetricSchema,
  year: performanceMetricSchema.optional(),
  totalUnits: z.number(),
  roi: z.number(),
  winPercentage: z.number(),
  streak: z.object({
    label: z.string(),
    count: z.number(),
    direction: z.enum(["positive", "neutral", "negative"]),
  }),
});

export const proofPointSchema = z.object({
  date: z.string(),
  units: z.number(),
  cumulativeUnits: z.number(),
  wins: z.number().optional(),
  losses: z.number().optional(),
});

export const archiveFiltersSchema = z.object({
  query: z.string().optional(),
  sport: z.string().optional(),
  status: resultStatusSchema.optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

export const authUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  emailVerified: z.boolean().optional(),
  role: z.enum(["subscriber", "admin", "analyst"]).default("subscriber"),
});

export const loginResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string().optional(),
  user: authUserSchema,
});

export const subscriptionStatusSchema = z.object({
  active: z.boolean(),
  plan: z.string().optional(),
  renewsAt: z.string().optional(),
  stripeCustomerId: z.string().optional(),
});

export const authSessionSchema = z.object({
  id: z.string(),
  device: z.string(),
  browser: z.string().optional(),
  location: z.string().optional(),
  ipAddress: z.string().optional(),
  createdAt: z.string(),
  lastSeenAt: z.string(),
  current: z.boolean().default(false),
});

export const mfaFactorSchema = z.object({
  id: z.string(),
  friendlyName: z.string().optional(),
  factorType: z.string(),
  status: z.string(),
  createdAt: z.string().optional(),
});

export const mfaEnrollmentSchema = z.object({
  factorId: z.string(),
  qrCodeDataUrl: z.string(),
  secret: z.string().optional(),
  recoveryCodes: z.array(z.string()).default([]),
});

export type ResultStatus = z.infer<typeof resultStatusSchema>;
export type NeriCard = z.infer<typeof neriCardSchema>;
export type PerformanceMetric = z.infer<typeof performanceMetricSchema>;
export type ProofSummary = z.infer<typeof proofSummarySchema>;
export type ProofPoint = z.infer<typeof proofPointSchema>;
export type ArchiveFilters = z.infer<typeof archiveFiltersSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type SubscriptionStatus = z.infer<typeof subscriptionStatusSchema>;
export type AuthSession = z.infer<typeof authSessionSchema>;
export type MfaFactor = z.infer<typeof mfaFactorSchema>;
export type MfaEnrollment = z.infer<typeof mfaEnrollmentSchema>;
