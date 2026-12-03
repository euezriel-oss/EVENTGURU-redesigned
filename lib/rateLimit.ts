/**
 * Small fixed-window in-memory rate limiter. Right-sized for a single-laptop
 * SQLite deployment: no external store, per-process memory only.
 */

type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()

const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 5

export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number }

export function checkRateLimit(key: string, maxAttempts = MAX_ATTEMPTS, windowMs = WINDOW_MS): RateLimitResult {
  const now = Date.now()
  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfterSeconds: 0 }
  }
  bucket.count += 1
  const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
  if (bucket.count > maxAttempts) {
    return { allowed: false, retryAfterSeconds }
  }
  return { allowed: true, retryAfterSeconds: 0 }
}

/** Successful auth clears the caller's buckets so legitimate users are not locked out. */
export function resetRateLimit(...keys: string[]) {
  for (const key of keys) buckets.delete(key)
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim() || 'unknown'
  return request.headers.get('x-real-ip') || 'local'
}

/** Test hook: clears every bucket between test cases. */
export function clearAllRateLimits() {
  buckets.clear()
}
