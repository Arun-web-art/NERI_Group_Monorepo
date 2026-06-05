export const logger = {
  info: (...args: any[]) => {
    console.log("[INFO]", ...args);
  },

  error: (...args: any[]) => {
    console.error("[ERROR]", ...args);
  },

  warn: (...args: any[]) => {
    console.warn("[WARN]", ...args);
  },
};

export function logApiRequest(req: Request) {
  const origin = req.headers.get("origin") ?? "none";
  const referer = req.headers.get("referer") ?? "none";
  console.info(`[API] ${req.method} ${req.url} origin=${origin} referer=${referer}`);
}

export function logApiError(req: Request, err: unknown) {
  const origin = req.headers.get("origin") ?? "none";
  const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  console.error(`[API] ${req.method} ${req.url} origin=${origin} error=${message}`);
  if (err instanceof Error && err.stack) {
    console.error(err.stack);
  }
}
