// Lightweight global client-side cache (in-memory + localStorage with TTL)
const memCache = new Map<string, { value: unknown; expiresAt: number }>();

export function getCached<T>(key: string): T | null {
  const now = Date.now();
  const mem = memCache.get(key);
  if (mem && mem.expiresAt > now) return mem.value as T;

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(`lxfx_cache_${key}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { value: T; expiresAt: number };
        if (parsed.expiresAt > now) {
          memCache.set(key, parsed);
          return parsed.value;
        }
        localStorage.removeItem(`lxfx_cache_${key}`);
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export function setCached<T>(key: string, value: T, ttlMs = 120_000): void {
  const entry = { value, expiresAt: Date.now() + ttlMs };
  memCache.set(key, entry);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(`lxfx_cache_${key}`, JSON.stringify(entry));
    } catch {
      // ignore quota
    }
  }
}

export function invalidateCached(key: string): void {
  memCache.delete(key);
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(`lxfx_cache_${key}`);
    } catch {
      // ignore
    }
  }
}
