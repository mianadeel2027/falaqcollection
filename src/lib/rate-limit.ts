import "server-only";

type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();

/** Simple in-memory fixed-window limiter. Good enough for a single instance; swap for Redis when scaling out. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (b.count >= limit) return false;
  b.count += 1;
  return true;
}
