# Local Caching System Design Specification (Student UI)

## Overview
This specification details the local caching layer implemented specifically for the Student UI in Denter. The primary goal is to eliminate redundant database calls to Supabase, accelerate initial page load speed, and reduce database traffic, while leaving the Admin Suite completely uncached for maximum operational reliability.

## Scope & Architectural Constraints
- **Target Context**: Student UI (`src/App.tsx` and public student services/components).
- **Future Separation**: The Admin Suite (`src/admin/*`) will be extracted into a separate project in the future. The caching system must be completely self-contained within Student UI services (`src/services/cache.ts` / student API methods) so that extracting Admin later requires zero changes to the cache system and does not break any existing Admin actions in the interim.
- **Exclusions**: Admin Suite (`src/admin/*`) will bypass the cache layer completely and execute direct Supabase queries.
- **Invalidation Strategy**: Time-To-Live (TTL) expiration with Stale-While-Revalidate background fetching. Manual auto-invalidation is omitted per requirements to keep Admin and Student layers decoupled.

## System Architecture

```
                       ┌─────────────────────────┐
                       │       Student UI        │
                       │      (src/App.tsx)      │
                       └────────────┬────────────┘
                                    │
                                    ▼
                       ┌─────────────────────────┐
                       │   Cached API Layer      │
                       │  (src/services/api.ts)  │
                       └────────────┬────────────┘
                                    │
                         ┌──────────┴──────────┐
                         │                     │
                (Cache Hit)                  (Cache Miss / Revalidate)
                         │                     │
                         ▼                     ▼
             ┌───────────────────────┐  ┌───────────────────────┐
             │     CacheManager      │  │    Supabase Client    │
             │ (src/services/cache) │  │       (Database)      │
             │ Memory + localStorage │  └───────────────────────┘
             └───────────────────────┘
```

---

### 1. Cache Manager Module (`src/services/cache.ts`)
The `CacheManager` class manages dual-layer storage (in-memory `Map` + `localStorage` backing):
- **Memory Cache**: Fast runtime lookup without JSON deserialization overhead.
- **LocalStorage Persistence**: Persists cache across page reloads and browser sessions.
- **Stale-While-Revalidate Flow**:
  1. Look up cached record by key.
  2. **Fresh** (`age < TTL`): Return cached data immediately.
  3. **Stale** (`age >= TTL`): Return cached data immediately so UI renders instantly, then execute background request to refresh cache. Call optional `onRevalidate` callback when new data arrives.
  4. **Miss** (`no cache`): Fetch live data from Supabase, store in cache, and return.

#### Default Configured TTLs:
- **Groups**: 15 minutes (`900,000 ms`)
- **Schedule Stream**: 5 minutes (`300,000 ms`)
- **Notifications**: 3 minutes (`180,000 ms`)

---

### 2. API Integration Layer (`src/services/api.ts`)
The core API service exposes cached getters specifically for public student consumption while preserving direct uncached calls for Admin:
- `fetchScheduleStreamCached(groupCode?: string, options?: { forceRefresh?: boolean })`
- `fetchNotificationsCached(options?: { forceRefresh?: boolean })`
- `fetchGroupsCached(options?: { forceRefresh?: boolean })`

Admin calls (`fetchGroups`, `fetchScheduleStream`, `fetchNotifications`, `fetchProfessors`, `fetchLocations` inside `SupabaseDataService`) remain 100% direct and uncached.

---

### 3. Student UI Integration (`src/App.tsx`)
- `App.tsx` replaces public fetch calls with `fetchGroupsCached`, `fetchScheduleStreamCached`, and `fetchNotificationsCached`.
- Realtime notifications subscriber (`useRealtimeNotifications`) continues to work natively; when a new notification arrives via realtime payload, it updates state and refreshes the cache entry.

---

## Verification & Testing Plan
1. **Cache Unit Tests (`src/tests/cache.test.ts`)**:
   - Verify cache hit returns cached item.
   - Verify expired TTL triggers revalidation.
   - Verify memory fallback when `localStorage` is unavailable.
2. **Type Checking & Linting**:
   - Run `npm run type-check` and `npm run lint`.
3. **Test Suite**:
   - Run `npm test` to verify zero regressions across edge functions and data services.
