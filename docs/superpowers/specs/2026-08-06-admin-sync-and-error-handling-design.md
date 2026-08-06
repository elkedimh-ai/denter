# Technical Design Spec: Admin Dashboard Synchronous State Sync, Realtime Subscriptions & Strict Error Handling

**Date:** 2026-08-06  
**Status:** Approved  
**Scope:** Architecture overhaul for Denter's Admin Dashboard to enforce synchronous database state updates, Realtime multi-delegate subscriptions, single database source-of-truth, and strict error handling (zero silent failures, no local storage fallbacks).

---

## 1. Executive Summary

This spec outlines the design for:
1. **Single Source of Truth:** Making Supabase PostgreSQL the sole data source for the Admin Dashboard (eliminating `LocalStorageDataService` and mock initializers in Admin mode).
2. **Synchronous State Synchronization ("Fire & Await Confirmation"):** Transitioning all Admin UI actions from optimistic "fire-and-forget" updates to synchronous confirmation, where React state updates *only after* the remote database / Edge Function confirms success with HTTP 200/201.
3. **Realtime Multi-Delegate Sync:** Subscribing the Admin Dashboard to Supabase Postgres Realtime (`postgres_changes` on `sessions`, `notifications`, `groups`, `professors`, `locations`, `user_profiles`) so multiple delegates working simultaneously stay seamlessly in sync.
4. **Strict Error Handling & UI Recovery:** Providing detailed error toasts and inline red error alert banners inside form modals when database mutations fail, while keeping forms open for user correction.

---

## 2. Component & Service Architecture

```
src/admin/
├── hooks/
│   ├── useDataService.ts          # State manager: awaits DB confirmation before state updates
│   └── useAdminRealtimeSync.ts    # Realtime listener for Postgres changes across all admin tables
├── services/
│   ├── dataService.ts             # Strict SupabaseDataService (no localStorage fallback)
│   └── api.ts                     # API service layer (Edge Functions & RPC calls)
└── components/
    ├── SessionsSection.tsx        # UI with inline error banners & submitting states
    ├── NotificationsSection.tsx   # UI with inline error banners & submitting states
    ├── GroupsSection.tsx          # UI with inline error banners & submitting states
    ├── ProfessorsSection.tsx      # UI with inline error banners & submitting states
    ├── LocationsSection.tsx       # UI with inline error banners & submitting states
    └── SessionFormModal.tsx       # Form modal with error state & loading spinners
```

---

## 3. Data Flow & Mutation Protocol

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Delegate / Super Admin
    participant UI as Modal Form Component
    participant Hook as useDataService Hook
    participant Svc as SupabaseDataService
    participant Edge as Supabase Edge Function
    participant DB as PostgreSQL Database
    participant RT as Supabase Realtime

    Admin->>UI: Submit Form (Create / Edit)
    UI->>UI: Set isSubmitting = true, Clear old inline errors
    UI->>Hook: Call mutation (e.g. createSession)
    Hook->>Svc: Invoke API service
    Svc->>Edge: HTTP POST/PUT request with Bearer JWT
    
    alt Success Case
        Edge->>DB: Write to database
        DB-->>Edge: Returns created/updated record
        Edge-->>Svc: HTTP 200/201 + JSON payload
        Svc-->>Hook: Resolves with confirmed DB record
        Hook->>Hook: Update React state (setSessions)
        Hook->>UI: Resolve Promise
        UI->>UI: Show success Toast, Close Modal
        DB-->>RT: Postgres INSERT/UPDATE event
        RT-->>OtherAdmins: Push Realtime notification to other open Admin Dashboards
    else Error Case (Auth failure, RLS block, Validation error)
        Edge-->>Svc: HTTP 400/401/403/500 + Error message
        Svc-->>Hook: Rejects with Error(message)
        Hook->>Hook: State UNCHANGED (No optimistic update)
        Hook->>UI: Throws Error
        UI->>UI: Display Inline Red Error Banner, Keep Modal Open, Set isSubmitting = false
    end
```

---

## 4. Key Implementation Details

### 4.1 Strict `SupabaseDataService` (`src/admin/services/dataService.ts`)
- Implements `DataService` interface by directly invoking `api.ts` methods:
  - `sessions`: calls `fetchScheduleStream`, `createSession`, `updateSession`, `deleteSession` via `admin-sessions` Edge Function.
  - `notifications`: calls `fetchNotifications`, `createNotification`, `updateNotification`, `toggleNotification`, `deleteNotification` via `admin-notifications` Edge Function.
  - `groups`, `professors`, `locations`: calls `admin-entities` Edge Function.
- **No LocalStorage Fallback:** If an API call fails or env variables are missing, throws `new Error(apiError)`.

### 4.2 Realtime Subscription Hook (`src/admin/hooks/useAdminRealtimeSync.ts`)
- Listens to Supabase `postgres_changes` channel for `public` schema tables (`sessions`, `notifications`, `groups`, `professors`, `locations`, `user_profiles`).
- Triggers a debounced refetch callback (`onDataChange`) whenever any table changes remotely.

### 4.3 UI Error Banners & Submitting States
- Add `error` and `isSubmitting` local state to form modals (`SessionFormModal`, `GroupsSection`, `ProfessorsSection`, `LocationsSection`, `NotificationsSection`).
- Display alert component:
  ```tsx
  {error && (
    <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
      <AlertTriangle className="w-4 h-4 shrink-0" />
      <span>{error}</span>
    </div>
  )}
  ```
- Disable submit buttons and show spinner while `isSubmitting === true`.

---

## 5. Verification Plan

1. **Unit & Integration Tests:** Run `npm test` to verify database and Edge Function suites pass.
2. **Synchronous Mutation Verification:**
   - Attempt creation with invalid auth token -> verify modal remains open with red inline error banner and state is unchanged.
   - Perform valid creation -> verify spinner displays, modal closes on DB HTTP 200 response, and new item appears.
3. **Realtime Multi-Admin Verification:**
   - Open 2 browser tabs in Admin Dashboard mode -> create an entity in tab 1 -> verify tab 2 instantly updates without manual page refresh.
4. **Quality & Diagnostics:** Run `npm run build && npm run doctor` -> 0 errors, 100/100 score.
