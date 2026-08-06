# Local Caching System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a local in-memory and `localStorage` caching system for Student UI data fetching (Schedule Stream, Notifications, Groups) to eliminate unnecessary Supabase database calls and accelerate page load speed, while keeping the Admin Suite 100% uncached and decoupled.

**Architecture:** A lightweight, dual-storage `CacheManager` (`src/services/cache.ts`) using memory `Map` and `localStorage` persistence with Stale-While-Revalidate pattern and configurable TTLs. Wrapped in dedicated student API methods in `src/services/api.ts` and consumed in `src/App.tsx`.

**Tech Stack:** TypeScript, React 19, Vitest, Supabase client (`@supabase/supabase-js`).

## Global Constraints
- Target Scope: Student UI (`src/App.tsx` and public student API methods) only.
- Exclusions: Admin Suite (`src/admin/*`) and `SupabaseDataService` must remain completely uncached and direct to Supabase for 100% data reliability.
- Invalidation Strategy: Time-To-Live (TTL) expiration with Stale-While-Revalidate background revalidation.
- TTL Defaults:
  - Groups: 15 minutes (`900000` ms)
  - Schedule Stream: 5 minutes (`300000` ms)
  - Notifications: 3 minutes (`180000` ms)

---

### Task 1: Create Cache Manager Module & Unit Tests

**Files:**
- Create: `src/services/cache.ts`
- Create: `src/tests/cache.test.ts`

**Interfaces:**
- Consumes: Standard browser `localStorage` and TypeScript generics.
- Produces: `cacheManager` object with methods:
  - `get<T>(key: string): { data: T; isStale: boolean } | null`
  - `set<T>(key: string, data: T, ttlMs?: number): void`
  - `fetchWithCache<T>(key: string, fetcher: () => Promise<T>, ttlMs?: number, onRevalidate?: (freshData: T) => void, forceRefresh?: boolean): Promise<T>`
  - `clear(keyPattern?: string): void`

- [ ] **Step 1: Write the failing unit tests for CacheManager**

Create `src/tests/cache.test.ts`:
```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { cacheManager } from '../services/cache';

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
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run src/tests/cache.test.ts`
Expected: FAIL ("Cannot find module '../services/cache'")

- [ ] **Step 3: Implement CacheManager in `src/services/cache.ts`**

Create `src/services/cache.ts`:
```typescript
interface CacheRecord<T> {
  data: T;
  timestamp: number;
  ttlMs: number;
}

const STORAGE_PREFIX = 'denter_cache:v1:';

export class CacheManager {
  private memoryCache = new Map<string, CacheRecord<any>>();

  private getStorageKey(key: string): string {
    return `${STORAGE_PREFIX}${key}`;
  }

  set<T>(key: string, data: T, ttlMs: number = 300000): void {
    const record: CacheRecord<T> = {
      data,
      timestamp: Date.now(),
      ttlMs,
    };
    this.memoryCache.set(key, record);

    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(this.getStorageKey(key), JSON.stringify(record));
      } catch (err) {
        console.warn(`[CacheManager] LocalStorage set quota exceeded for key "${key}"`, err);
      }
    }
  }

  get<T>(key: string): { data: T; isStale: boolean } | null {
    let record: CacheRecord<T> | undefined = this.memoryCache.get(key);

    if (!record && typeof window !== 'undefined' && window.localStorage) {
      try {
        const item = window.localStorage.getItem(this.getStorageKey(key));
        if (item) {
          record = JSON.parse(item) as CacheRecord<T>;
          if (record && record.timestamp && record.data !== undefined) {
            this.memoryCache.set(key, record);
          } else {
            record = undefined;
          }
        }
      } catch (err) {
        console.warn(`[CacheManager] Failed to read LocalStorage key "${key}"`, err);
      }
    }

    if (!record) return null;

    const isStale = Date.now() - record.timestamp > record.ttlMs;
    return { data: record.data, isStale };
  }

  async fetchWithCache<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttlMs: number = 300000,
    onRevalidate?: (freshData: T) => void,
    forceRefresh: boolean = false
  ): Promise<T> {
    if (!forceRefresh) {
      const cached = this.get<T>(key);
      if (cached) {
        if (cached.isStale) {
          // Background revalidation
          fetcher()
            .then((fresh) => {
              this.set(key, fresh, ttlMs);
              if (onRevalidate) onRevalidate(fresh);
            })
            .catch((err) => {
              console.warn(`[CacheManager] Background revalidation failed for key "${key}"`, err);
            });
        }
        return cached.data;
      }
    }

    const fresh = await fetcher();
    this.set(key, fresh, ttlMs);
    return fresh;
  }

  clear(keyPattern?: string): void {
    if (!keyPattern) {
      this.memoryCache.clear();
      if (typeof window !== 'undefined' && window.localStorage) {
        const keysToRemove: string[] = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k && k.startsWith(STORAGE_PREFIX)) {
            keysToRemove.push(k);
          }
        }
        keysToRemove.forEach((k) => window.localStorage.removeItem(k));
      }
      return;
    }

    for (const key of Array.from(this.memoryCache.keys())) {
      if (key.includes(keyPattern)) {
        this.memoryCache.delete(key);
      }
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      const targetPrefix = `${STORAGE_PREFIX}${keyPattern}`;
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.includes(targetPrefix)) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => window.localStorage.removeItem(k));
    }
  }
}

export const cacheManager = new CacheManager();
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/tests/cache.test.ts`
Expected: PASS (5/5 tests passing)

- [ ] **Step 5: Commit CacheManager module and tests**

```bash
git add src/services/cache.ts src/tests/cache.test.ts
git commit -m "feat: add CacheManager module with in-memory and localStorage persistence"
```

---

### Task 2: Add Cached API Methods for Student UI

**Files:**
- Modify: `src/services/api.ts`

**Interfaces:**
- Consumes: `cacheManager` from `./cache`
- Produces:
  - `fetchScheduleStreamCached(groupCode?: string, options?: { forceRefresh?: boolean; onRevalidate?: (data: RpcScheduleStreamItem[]) => void })`
  - `fetchNotificationsCached(options?: { forceRefresh?: boolean; onRevalidate?: (data: any[]) => void })`
  - `fetchGroupsCached(options?: { forceRefresh?: boolean; onRevalidate?: (data: any[]) => void })`

- [ ] **Step 1: Import cacheManager in `src/services/api.ts`**

In `src/services/api.ts`:
Add import:
```typescript
import { cacheManager } from './cache';
```

- [ ] **Step 2: Add cached functions in `src/services/api.ts`**

Add cached student helper functions:
```typescript
// ----------------------------------------------------------------------
// Cached Student UI API Methods
// ----------------------------------------------------------------------

export const STUDENT_CACHE_TTLS = {
  SCHEDULE: 5 * 60 * 1000,    // 5 minutes
  NOTIFICATIONS: 3 * 60 * 1000, // 3 minutes
  GROUPS: 15 * 60 * 1000,     // 15 minutes
};

export async function fetchScheduleStreamCached(
  groupCode?: string,
  options?: { forceRefresh?: boolean; onRevalidate?: (data: RpcScheduleStreamItem[]) => void }
): Promise<{ data: RpcScheduleStreamItem[]; error: string | null }> {
  const cacheKey = `schedule_stream:${groupCode || 'all'}`;
  try {
    const data = await cacheManager.fetchWithCache<RpcScheduleStreamItem[]>(
      cacheKey,
      async () => {
        const res = await fetchScheduleStream(groupCode);
        if (res.error) throw new Error(res.error);
        return res.data || [];
      },
      STUDENT_CACHE_TTLS.SCHEDULE,
      (freshData) => {
        if (options?.onRevalidate) options.onRevalidate(freshData);
      },
      options?.forceRefresh
    );
    return { data, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Exception in fetchScheduleStreamCached';
    return { data: [], error: msg };
  }
}

export async function fetchNotificationsCached(
  options?: { forceRefresh?: boolean; onRevalidate?: (data: any[]) => void }
): Promise<{ data: any[]; error: string | null }> {
  const cacheKey = 'notifications';
  try {
    const data = await cacheManager.fetchWithCache<any[]>(
      cacheKey,
      async () => {
        const res = await fetchNotifications();
        if (res.error) throw new Error(res.error);
        return res.data || [];
      },
      STUDENT_CACHE_TTLS.NOTIFICATIONS,
      (freshData) => {
        if (options?.onRevalidate) options.onRevalidate(freshData);
      },
      options?.forceRefresh
    );
    return { data, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Exception in fetchNotificationsCached';
    return { data: [], error: msg };
  }
}

export async function fetchGroupsCached(
  options?: { forceRefresh?: boolean; onRevalidate?: (data: any[]) => void }
): Promise<{ data: any[]; error: string | null }> {
  const cacheKey = 'groups';
  try {
    const data = await cacheManager.fetchWithCache<any[]>(
      cacheKey,
      async () => {
        const res = await fetchGroups();
        if (res.error) throw new Error(res.error);
        return res.data || [];
      },
      STUDENT_CACHE_TTLS.GROUPS,
      (freshData) => {
        if (options?.onRevalidate) options.onRevalidate(freshData);
      },
      options?.forceRefresh
    );
    return { data, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Exception in fetchGroupsCached';
    return { data: [], error: msg };
  }
}
```

And update `export const api = { ... }` in `src/services/api.ts` to include `fetchScheduleStreamCached`, `fetchNotificationsCached`, and `fetchGroupsCached`.

- [ ] **Step 3: Verify existing tests pass**

Run: `npm test`
Expected: PASS across all test files.

- [ ] **Step 4: Commit cached API methods**

```bash
git add src/services/api.ts
git commit -m "feat: add cached API getters for Student UI in services/api.ts"
```

---

### Task 3: Integrate Cached API into Student App & Verify System

**Files:**
- Modify: `src/App.tsx:96-154`

**Interfaces:**
- Consumes: `api.fetchGroupsCached`, `api.fetchScheduleStreamCached`, `api.fetchNotificationsCached` from `src/services/api.ts`.
- Produces: Updated `App.tsx` leveraging local cache with background revalidation.

- [ ] **Step 1: Update data fetching calls in `src/App.tsx`**

In `src/App.tsx`:
1. In `useEffect` for groups: replace `api.fetchGroups()` with `api.fetchGroupsCached({ onRevalidate: ... })`.
2. In `loadSchedule`: replace `api.fetchScheduleStream(groupCode)` with `api.fetchScheduleStreamCached(groupCode, { onRevalidate: ... })`.
3. In `loadNotifications`: replace `api.fetchNotifications()` with `api.fetchNotificationsCached({ onRevalidate: ... })`.

- [ ] **Step 2: Run type check and linter**

Run: `npm run type-check && npm run lint`
Expected: 0 errors.

- [ ] **Step 3: Run full test suite**

Run: `npm test`
Expected: PASS across all test files.

- [ ] **Step 4: Commit Student UI integration**

```bash
git add src/App.tsx
git commit -m "feat: switch Student UI data fetching to local cached API methods"
```
