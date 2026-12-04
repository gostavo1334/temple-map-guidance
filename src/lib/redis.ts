import { Redis } from "@upstash/redis";

let redisInstance: Redis | null = null;

export function isRedisConfigured(): boolean {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return Boolean(
    url &&
      token &&
      !url.includes("your-upstash") &&
      !token.includes("your-upstash")
  );
}

export function getRedis(): Redis | null {
  if (!isRedisConfigured()) return null;
  if (!redisInstance) {
    redisInstance = new Redis({
      url: (process.env.UPSTASH_REDIS_REST_URL ||
        process.env.KV_REST_API_URL)!,
      token: (process.env.UPSTASH_REDIS_REST_TOKEN ||
        process.env.KV_REST_API_TOKEN)!,
    });
  }
  return redisInstance;
}

export async function redisGet<T>(key: string): Promise<T | null> {
  const redis = getRedis();
  if (!redis) return null;
  try {
    const value = await redis.get<T>(key);
    return value ?? null;
  } catch {
    return null;
  }
}

export async function redisSet<T>(
  key: string,
  value: T,
  ttlSeconds: number
): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  try {
    await redis.set(key, value, { ex: ttlSeconds });
  } catch {
    // Non-fatal: cache write failure should never break the request
  }
}

export async function redisClearPlacesCache(): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  try {
    await redis.del("places:all");
    const slugKeys = await redis.keys("place:*");
    if (slugKeys.length > 0) {
      await redis.del(...slugKeys);
    }
  } catch {
    // Non-fatal
  }
}
