export type ParsedApiError = {
  status?: number;
  code?: string;
  message?: string;
  duplicate?: boolean;
};

export function parseApiErrorPayload(payload: unknown): ParsedApiError {
  if (!payload || typeof payload !== 'object') return {};
  const p = payload as Record<string, unknown>;
  return {
    status: typeof p.status === 'number' ? p.status : undefined,
    code: typeof p.code === 'string' ? p.code : undefined,
    message: typeof p.message === 'string' ? p.message : undefined,
    duplicate: typeof p.duplicate === 'boolean' ? p.duplicate : undefined,
  };
}

export function getFriendlyErrorMessage(err: ParsedApiError | Error | null): string {
  if (!err) return 'Unable to complete your request right now.';

  if (err instanceof Error) {
    // network or unexpected
    return 'Connection issue detected. Please check your internet and try again.';
  }

  const status = (err as ParsedApiError).status;
  const duplicate = (err as ParsedApiError).duplicate;

  if (status === 409 || duplicate) {
    return "You're already on the waitlist. We'll notify you when your access opens.";
  }

  if (status === 400) return 'Please complete all required fields.';
  if (status === 429) return 'Too many requests. Please wait a moment before trying again.';
  if (status === 500) return 'Our systems are temporarily unavailable. Please try again shortly.';

  if (status === 0 || status === undefined) return 'Connection issue detected. Please check your internet and try again.';

  return 'Unable to complete your request right now.';
}
