import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureAllowedOrigin, json, preflight } from "@/lib/cors";
import { logApiError, logApiRequest } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS(req: NextRequest) { return preflight(req); }

export async function GET(req: NextRequest) {
  logApiRequest(req);
  try {
    ensureAllowedOrigin(req);
    await prisma.$queryRaw`SELECT 1`;
    return json({ ok: true, ts: new Date().toISOString() }, { req, status: 200 });
  } catch (err) {
    logApiError(req, err);
    return json({ ok: false }, { req, status: 503 });
  }
}
