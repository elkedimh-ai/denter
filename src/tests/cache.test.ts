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

  it('clears all schedule_stream related keys when cacheManager.clear("schedule_stream") is called', () => {
    cacheManager.set('schedule_stream_week:g1:2026-08-07', ['week_data']);
    cacheManager.set('schedule_stream_month:g1:2026-08', ['month_data']);
    cacheManager.set('notifications', ['notif_data']);

    cacheManager.clear('schedule_stream');

    expect(cacheManager.get('schedule_stream_week:g1:2026-08-07')).toBeNull();
    expect(cacheManager.get('schedule_stream_month:g1:2026-08')).toBeNull();
    expect(cacheManager.get('notifications')).not.toBeNull();
  });
});

import { getWeekRangeISO, getCalendarGridRangeISO } from '../services/api';

describe('Schedule Date Range Helpers', () => {
  it('calculates 1-week rolling window correctly starting at 00:00:00 to +7 days 23:59:59.999', () => {
    const baseDate = new Date('2026-08-07T10:30:00Z');
    const { fromIso, toIso } = getWeekRangeISO(baseDate);

    const fromDate = new Date(fromIso);
    const toDate = new Date(toIso);

    expect(fromDate.getHours()).toBe(0);
    expect(fromDate.getMinutes()).toBe(0);
    expect(fromDate.getSeconds()).toBe(0);
    expect(fromDate.getMilliseconds()).toBe(0);

    const diffDays = Math.round((toDate.getTime() - fromDate.getTime()) / (24 * 3600 * 1000));
    expect(diffDays).toBe(8);
  });

  it('calculates 42-day calendar grid range correctly for a given year and month', () => {
    // August 2026 (month 7)
    const { fromIso, toIso } = getCalendarGridRangeISO(2026, 7);

    const fromDate = new Date(fromIso);
    const toDate = new Date(toIso);

    expect(fromDate.getHours()).toBe(0);
    expect(fromDate.getMinutes()).toBe(0);

    // Grid total span: 42 cells total (41 days between start of 1st cell and start of 42nd cell)
    const diffMs = toDate.getTime() - fromDate.getTime();
    const diffDays = Math.ceil(diffMs / (24 * 3600 * 1000));
    expect(diffDays).toBe(42);
  });
});

