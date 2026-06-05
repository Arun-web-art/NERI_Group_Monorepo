import { env } from "./env";

const allowed = env.ALLOWED_ORIGINS.split(",").map((s) => s.trim()).filter(Boolean);

function getRequestOrigin(req: Request): string | null {
  const origin = req.headers.get("origin");
  if (origin) return origin;
  const referer = req.headers.get("referer");
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

export function isAllowedOrigin(origin: string | null): boolean {
  return origin ? allowed.includes(origin) : false;
}

export function ensureAllowedOrigin(req: Request): void {
  const origin = getRequestOrigin(req);
  if (origin && !allowed.includes(origin)) {
    throw new Error("Origin not allowed");
  }
}

export function corsHeaders(origin: string | null): Record<string, string> {
  const allow = origin && allowed.includes(origin) ? origin : allowed[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Turnstile-Token, X-Requested-With, X-CSRF-Token",
    "Access-Control-Allow-Credentials": "false",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

export function preflight(req: Request): Response {
  return new Response(null, { status: 204, headers: corsHeaders(req.headers.get("origin")) });
}

export function json(body: unknown, init: ResponseInit & { req: Request }) {
  const { req, headers, ...rest } = init;
  return new Response(JSON.stringify(body), {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(req.headers.get("origin")),
      ...(headers as Record<string, string> | undefined),
    },
  });
}
