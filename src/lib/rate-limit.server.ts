// Best-effort, dependency-free per-IP rate limiting for sensitive endpoints
// (sign-in, sign-up, invite-code joins). On serverless platforms each instance
// keeps its own window, so this throttles bursts rather than enforcing a global
// quota — enough to make credential and invite-code brute force impractical.

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;

const buckets = new Map<string, number[]>();

export function isRateLimited(request: Request, maxRequests = MAX_REQUESTS): boolean {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = (
    forwarded?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  ).slice(0, 64);

  const now = Date.now();
  const bucket = (buckets.get(ip) ?? []).filter((stamp) => now - stamp < WINDOW_MS);

  if (bucket.length >= maxRequests) {
    buckets.set(ip, bucket);
    return true;
  }

  bucket.push(now);
  buckets.set(ip, bucket);

  // Opportunistic pruning so the map stays bounded under address spoofing.
  if (buckets.size > 5000) {
    for (const [key, stamps] of buckets) {
      if (stamps.every((stamp) => now - stamp >= WINDOW_MS)) {
        buckets.delete(key);
      }
    }
  }

  return false;
}
