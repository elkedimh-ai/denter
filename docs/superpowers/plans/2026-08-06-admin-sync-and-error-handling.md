# Implementation Plan: Admin Dashboard Synchronous State Sync, Realtime Subscriptions & Strict Error Handling

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Overhaul Denter's Admin Dashboard to enforce synchronous database state sync ("fire & await confirmation"), single database source of truth (strict `SupabaseDataService`), multi-delegate Realtime subscriptions, and inline modal error banners with zero silent failures.

**Architecture:** `SupabaseDataService` delegates directly to `api.ts` (RPCs & Deno Edge Functions). `useDataService` awaits database response before modifying React state. `useAdminRealtimeSync` listens to `postgres_changes` across all 6 PostgreSQL admin tables. UI modals render inline red error banners and spinners during submission.

**Tech Stack:** React 19, TypeScript, `@supabase/supabase-js`, Vitest, Vite, Tailwind CSS, Lucide icons.

---

### Task 1: Strict `SupabaseDataService` Implementation

**Files:**
- Create/Modify: `src/admin/services/dataService.ts`
- Modify: `src/admin/hooks/useDataService.ts`
- Test: `npm test`

**Interfaces:**
- Consumes: `src/services/api.ts`
- Produces: `SupabaseDataService` implementing `DataService` interface without any localStorage fallback.

- [ ] **Step 1: Implement SupabaseDataService in src/admin/services/dataService.ts**

Write `SupabaseDataService` class implementing `DataService`:
- `sessions.getAll`: calls `api.fetchScheduleStream()` -> maps `RpcScheduleStreamItem` array to frontend `Session` format.
- `sessions.create`: calls `api.createSession(params)` -> returns created session or throws error message.
- `sessions.update`: calls `api.updateSession(id, params)` -> returns updated session.
- `sessions.delete`: calls `api.deleteSession(id)`.
- `notifications.getAll`: calls `api.fetchNotifications()`.
- `notifications.create/update/delete`: calls respective `api` methods.
- `groups.getAll/create/update/delete`: calls `api.fetchGroups`, `createGroup`, `updateGroup`, `deleteGroup`.
- `professors.getAll/create/update/delete`: calls `api.fetchProfessors`, `createProfessor`, `updateProfessor`, `deleteProfessor`.
- `locations.getAll/create/update/delete`: calls `api.fetchLocations`, `createLocation`, `updateLocation`, `deleteLocation`.

- [ ] **Step 2: Update useDataService to instantiate SupabaseDataService**

Update `useDataService.ts` to instantiate `SupabaseDataService` instead of `LocalStorageDataService`.

- [ ] **Step 3: Commit**

```bash
git add src/admin/services/dataService.ts src/admin/hooks/useDataService.ts
git commit -m "feat(admin): implement strict SupabaseDataService bound to Edge Functions and RPCs"
```

---

### Task 2: Realtime Multi-Delegate Subscription Hook

**Files:**
- Create: `src/admin/hooks/useAdminRealtimeSync.ts`
- Modify: `src/admin/hooks/useDataService.ts`

**Interfaces:**
- Consumes: Supabase `postgres_changes` channel
- Produces: Realtime database synchronization across admin dashboard instances

- [ ] **Step 1: Write useAdminRealtimeSync.ts**

Create `useAdminRealtimeSync` hook listening to `postgres_changes` on `sessions`, `notifications`, `groups`, `professors`, `locations`, `user_profiles`. Triggers debounced `onDataChange` callback.

- [ ] **Step 2: Integrate Realtime hook in useDataService.ts**

Call `useAdminRealtimeSync(loadInitialData)` inside `useDataService.ts` to auto-update state on remote database changes.

- [ ] **Step 3: Commit**

```bash
git add src/admin/hooks/useAdminRealtimeSync.ts src/admin/hooks/useDataService.ts
git commit -m "feat(admin): add Realtime multi-delegate subscription hook for database changes"
```

---

### Task 3: Synchronous State Updates & Toast Error Extraction

**Files:**
- Modify: `src/admin/hooks/useDataService.ts`

- [ ] **Step 1: Update useDataService CRUD handlers**

Ensure every CRUD handler (`createSession`, `updateSession`, `deleteSession`, `createNotification`, `createGroup`, `createProfessor`, `createLocation`, etc.):
1. Calls `await service.<entity>.<action>(...)` first.
2. Updates React state ONLY upon successful promise resolution.
3. On error, extracts exact message (`error instanceof Error ? error.message : String(error)`), calls `showToast(msg, 'error')`, and re-throws `error`.

- [ ] **Step 2: Commit**

```bash
git add src/admin/hooks/useDataService.ts
git commit -m "feat(admin): enforce synchronous database state updates and detailed toast errors"
```

---

### Task 4: Form Modal Loading & Inline Error Banners

**Files:**
- Modify: `src/admin/components/SessionFormModal.tsx`
- Modify: `src/admin/components/NotificationsSection.tsx`
- Modify: `src/admin/components/GroupsSection.tsx`
- Modify: `src/admin/components/ProfessorsSection.tsx`
- Modify: `src/admin/components/LocationsSection.tsx`

- [ ] **Step 1: Add error state & loading spinners to SessionFormModal**

Add `error` state and `isSubmitting` spinner to `SessionFormModal.tsx`. Render red inline alert banner on submission rejection and keep modal open.

- [ ] **Step 2: Add error state & loading spinners to entity sections**

Add `error` state and loading spinners to inline forms in `NotificationsSection.tsx`, `GroupsSection.tsx`, `ProfessorsSection.tsx`, and `LocationsSection.tsx`.

- [ ] **Step 3: Commit**

```bash
git add src/admin/components/
git commit -m "feat(admin): add inline error banners and submitting loading states to form modals"
```

---

### Task 5: Integration Testing & Verification

**Files:**
- Test: `npm test`
- Build & Doctor: `npm run build && npm run doctor`

- [ ] **Step 1: Run integration test suite**

Run `npm test`. Verify 100% pass rate across database and edge function suites.

- [ ] **Step 2: Run type check, build, and doctor**

Run `npm run build && npm run doctor`. Verify 0 errors, 100/100 React Doctor score.

- [ ] **Step 3: Push changes**

```bash
git push origin test/supabase-database-tests
```
