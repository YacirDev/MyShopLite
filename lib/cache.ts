// lib/cache.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

type CacheEnvelope<T> = {
  v: number;     // schema version
  ts: number;    // saved at (ms)
  ttl?: number;  // ms (optional)
  data: T;
};

export async function cacheSet<T>(
  key: string,
  data: T,
  opts?: { ttlMs?: number; version?: number }
) {
  const env: CacheEnvelope<T> = {
    v: opts?.version ?? 1,
    ts: Date.now(),
    ttl: opts?.ttlMs,
    data,
  };
  await AsyncStorage.setItem(key, JSON.stringify(env));
}

export async function cacheGet<T>(
  key: string,
  opts?: { version?: number }
): Promise<{ data: T | null; isStale: boolean }> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return { data: null, isStale: true };
  try {
    const env = JSON.parse(raw) as CacheEnvelope<T>;
    if (opts?.version && env.v !== opts.version) return { data: null, isStale: true };
    const expired = env.ttl ? Date.now() - env.ts > env.ttl : false;
    return { data: expired ? null : env.data, isStale: expired };
  } catch {
    return { data: null, isStale: true };
  }
}

export async function cacheClear(key: string) {
  await AsyncStorage.removeItem(key);
}
