import { Request, Response, NextFunction } from 'express';

interface RateLimitBucket {
  count: number;
  resetAtMs: number;
}

export interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
  message?: string;
}

/**
 * Lightweight, zero-dependency fixed-window rate limiter for Express routes.
 * Keys by verified worker UID when available, otherwise by client IP.
 */
export function createRateLimiter(options: RateLimitOptions) {
  const buckets = new Map<string, RateLimitBucket>();

  // Periodic stale-entry cleanup to prevent unbounded memory growth
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of buckets.entries()) {
      if (now >= v.resetAtMs) {
        buckets.delete(k);
      }
    }
  }, Math.max(options.windowMs, 60_000));
  cleanupInterval.unref?.();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const userUid = (req as { user?: { uid?: string } }).user?.uid;
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${options.keyPrefix}:${userUid || ip}`;

    let bucket = buckets.get(key);
    if (!bucket || now >= bucket.resetAtMs) {
      bucket = { count: 0, resetAtMs: now + options.windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;
    const remaining = Math.max(0, options.maxRequests - bucket.count);
    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(bucket.resetAtMs / 1000)));

    if (bucket.count > options.maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAtMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.status(429).json({
        success: false,
        error: 'TooManyRequests',
        message:
          options.message ||
          `Rate limit exceeded. Please retry after ${retryAfterSeconds} second(s).`,
      });
      return;
    }

    next();
  };
}
