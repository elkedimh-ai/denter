import { describe, it, expect, beforeEach, vi } from 'vitest';
import { cacheManager } from '../services/cache';

if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, val: string) => store.set(key, val),
    removeItem: (key: string) => store.delete(key),
    clear: () => store.clear(),
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    },
  };
  (globalThis as any).localStorage = mockLocalStorage;
  (globalThis as any).window = globalThis;
}

describe('CacheManager', () => {
  beforeEach(() => {
    cacheManager.clear();
    localStorage.clear();
  });

  it('stores and retrieves items within TTL', () => {
    cacheManager.set('test_key', { hello: 'world' }, 10000);
    const cached = cacheManager.get<{ hello: string }>('test_key');
    expect(cached).not.toBeNull();
    expect(cached?.data).toEqual({ hello: 'world' });
    expect(cached?.isStale).toBe(false);
  });

  it('marks items stale when TTL expires', () => {
    vi.useFakeTimers();
    const now = Date.now();
    vi.setSystemTime(now);

    cacheManager.set('stale_key', [1, 2, 3], 1000);
    vi.setSystemTime(now + 2000);

    const cached = cacheManager.get<number[]>('stale_key');
    expect(cached).not.toBeNull();
    expect(cached?.data).toEqual([1, 2, 3]);
    expect(cached?.isStale).toBe(true);

    vi.useRealTimers();
  });

  it('fetches fresh data on cache miss using fetchWithCache', async () => {
    const fetcher = vi.fn().mockResolvedValue(['data1', 'data2']);
    const res = await cacheManager.fetchWithCache('miss_key', fetcher, 5000);

    expect(res).toEqual(['data1', 'data2']);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('returns cached data instantly on hit and avoids calling fetcher if fresh', async () => {
    cacheManager.set('hit_key', ['cached_item'], 10000);
    const fetcher = vi.fn().mockResolvedValue(['fresh_item']);

    const res = await cacheManager.fetchWithCache('hit_key', fetcher, 10000);
    expect(res).toEqual(['cached_item']);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('triggers background revalidation when data is stale', async () => {
    vi.useFakeTimers();
    const now = Date.now();
    vi.setSystemTime(now);

    cacheManager.set('revalidate_key', 'old_data', 1000);
    vi.setSystemTime(now + 2000);

    const fetcher = vi.fn().mockResolvedValue('new_data');
    const onRevalidate = vi.fn();

    const res = await cacheManager.fetchWithCache('revalidate_key', fetcher, 1000, onRevalidate);
    expect(res).toBe('old_data'); // Instant stale response

    // Wait for microtask background fetch to finish
    await vi.useRealTimers();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(onRevalidate).toHaveBeenCalledWith('new_data');
  });
});
