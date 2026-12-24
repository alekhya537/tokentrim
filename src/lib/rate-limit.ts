/**
 * Tiny in-memory sliding-window rate limiter, shared by the intake and lead
 * endpoints. Per server instance (documented trade-off in ARCHITECTURE.md):
 * on a single free-tier instance this is a real bound; if the app scales to
 * many instances, move the counters to Supabase/Upstash. The LLM endpoint
 * additionally has a hard daily cap, so worst-case LLM spend stays bounded
 * even if an abuser spreads requests across instances.
 */
export class RateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private limit: number,
    private windowMs: number,
  ) {}

  /** Returns true when the key is over the limit (request should be rejected). */
  isLimited(key: string, now = Date.now()): boolean {
    const recent = (this.hits.get(key) ?? []).filter(
      (t) => now - t < this.windowMs,
    );
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return true;
    }
    recent.push(now);
    this.hits.set(key, recent);
    return false;
  }
}

export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
