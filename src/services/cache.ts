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
