// Rate limiting em memória (por instância). Em produção com várias instâncias,
// substitua por Redis/Upstash mantendo a mesma interface.
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit = 5, windowMs = 60_000) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true };
  }
  b.count++;
  return { ok: b.count <= limit };
}
