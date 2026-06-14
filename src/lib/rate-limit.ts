/**
 * Lightweight in-memory sliding-window rate limiter.
 *
 * ⚠️  This works for a single Node.js process (single-server / Vercel Fluid).
 *     For multi-instance deployments, swap the Map for an Upstash Redis store.
 *
 * Usage:
 *   const { success, retryAfter } = rateLimit(request, { limit: 30, window: 60 });
 *   if (!success) return rateLimitResponse(retryAfter);
 */

interface RequestRecord {
  count: number;
  /** Unix ms of the window start */
  windowStart: number;
}

// Keyed by IP — cleared automatically when the window expires on next hit
const store = new Map<string, RequestRecord>();

interface RateLimitOptions {
  /** Max requests per window */
  limit: number;
  /** Window size in seconds */
  window: number;
}

interface RateLimitResult {
  success: boolean;
  /** Remaining requests in this window */
  remaining: number;
  /** Seconds until the window resets (only set when success = false) */
  retryAfter?: number;
}

export function rateLimit(
  request: Request,
  { limit, window: windowSecs }: RateLimitOptions
): RateLimitResult {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";

  const key = `${ip}`;
  const now = Date.now();
  const windowMs = windowSecs * 1000;

  const record = store.get(key);

  if (!record || now - record.windowStart >= windowMs) {
    // New window
    store.set(key, { count: 1, windowStart: now });
    return { success: true, remaining: limit - 1 };
  }

  if (record.count >= limit) {
    const retryAfter = Math.ceil((record.windowStart + windowMs - now) / 1000);
    return { success: false, remaining: 0, retryAfter };
  }

  record.count += 1;
  return { success: true, remaining: limit - record.count };
}

/** Convenience: builds a 429 NextResponse */
export function rateLimitExceeded(retryAfter = 60): Response {
  return new Response(
    JSON.stringify({
      success: false,
      error: "Too many requests — please slow down.",
      code: "RATE_LIMITED",
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(retryAfter),
        "X-RateLimit-Limit": "30",
      },
    }
  );
}
