import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { newsletterSchema } from "@/lib/schemas";
import { ensureAllowedOrigin, json, preflight } from "@/lib/cors";
import { clientIp, makeLimiter } from "@/lib/ratelimit";
import { verifyTurnstile } from "@/lib/turnstile";
import { logApiError, logApiRequest } from "@/lib/logger";
import * as Sentry from "@sentry/nextjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const limiter = makeLimiter(5, 60, "leads");

export async function OPTIONS(req: NextRequest) {
  return preflight(req);
}

export async function POST(req: NextRequest) {
  logApiRequest(req);
  const ip = clientIp(req);

  try {
    ensureAllowedOrigin(req);

    if (limiter) {
      const { success } = await limiter.limit(ip);
      if (!success) return json({ error: "Too many requests" }, { req, status: 429 });
    }

    const parsed = newsletterSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "Invalid input" }, { req, status: 400 });
    const data = parsed.data;

    const ok = await verifyTurnstile(data.turnstileToken ?? null, ip);
    if (!ok) return json({ error: "Anti-spam verification failed" }, { req, status: 403 });

    try {
      await prisma.newsletterSubscriber.create({
        data: { email: data.email, source: data.source ?? "lead_capture" },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        return json({ ok: true, duplicate: true, message: "Already subscribed" }, { req, status: 200 });
      }
      throw e;
    }

    return json({ ok: true, message: "Subscribed" }, { req, status: 201 });
  } catch (err) {
    logApiError(req, err);
    Sentry.captureException(err);
    return json({ error: "Internal error" }, { req, status: 500 });
  }
}
