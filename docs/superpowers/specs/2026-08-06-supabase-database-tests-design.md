# Technical Design Spec: Supabase Automated Database & Edge Function Integration Tests

**Date:** 2026-08-06  
**Status:** Approved  
**Scope:** Automated Vitest integration test suite for Denter's Supabase PostgreSQL Database, Row Level Security (RLS) policies, RPC functions, and Deno Edge Functions API endpoints.

---

## 1. Executive Summary

This spec outlines an automated testing strategy using `vitest` and `@supabase/supabase-js`. The test suite ensures:
1. Sub-10ms public schedule streaming via `get_schedule_stream` RPC function returns valid pre-joined JSON.
2. PostgreSQL Row Level Security (RLS) policies strictly enforce public read access while blocking unauthenticated/anonymous mutations.
3. Multi-tier RBAC (`super_admin`, `delegate`, `pending`, `anon`) behaves correctly across all Deno Edge Functions (`auth-admin`, `admin-sessions`, `admin-notifications`, `admin-entities`).
4. Database relational integrity (foreign keys, `ON DELETE CASCADE`, unique code constraints) is maintained.

---

## 2. Test Architecture & File Structure

```
src/
└── tests/
    ├── database.test.ts        # PostgreSQL RPC, RLS, & schema constraint tests
    └── edge-functions.test.ts  # Edge Functions Auth & Admin CRUD API tests
```

### 2.1 Dependencies & Test Runner
- **Runner:** `vitest` (Fast, ESM-native TypeScript test runner compatible with Vite).
- **Client:** `@supabase/supabase-js` initialized with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

---

## 3. Detailed Test Suites

### 3.1 Database & RLS Suite (`src/tests/database.test.ts`)

1. **`get_schedule_stream` RPC Function:**
   - Call `supabase.rpc('get_schedule_stream', { p_group_code: 'GROUP_A' })`.
   - Assert return value is a valid JSON array.
   - Assert each item contains `id`, `code`, `title`, `type`, `start_time`, `end_time`, `location_name`, `professor_name`, `groups`.

2. **Public RLS Select Access:**
   - Anonymous client can `SELECT` from `groups`, `professors`, `locations`, `sessions`, `session_groups`.
   - Anonymous client can `SELECT` active notifications (`is_active = true`).

3. **Public RLS Mutation Blocks (Zero Trust):**
   - Direct anonymous `INSERT` into `sessions` returns RLS error (`42501`).
   - Direct anonymous `UPDATE` on `notifications` returns RLS error.
   - Direct anonymous `DELETE` on `groups` returns RLS error.

4. **Notification Visibility Rules:**
   - Inactive notifications (`is_active = false`) are excluded from public select results.

5. **`user_profiles` Security:**
   - Unauthenticated SELECT queries on `user_profiles` are blocked by RLS.

### 3.2 Edge Functions API Suite (`src/tests/edge-functions.test.ts`)

1. **`auth-admin` Function:**
   - Test `POST /register`: Registers new delegate → verifies response message ("Account pending admin approval").
   - Test `POST /login`: Pending account login returns `403 Forbidden`.
   - Test `GET /delegates`: Access with non-super_admin token returns `403 Forbidden`.

2. **`admin-sessions` Function:**
   - Test `POST /`: Unauthenticated request returns `401 Unauthorized`.
   - Test `OPTIONS /`: Preflight request returns HTTP 200 with `corsHeaders`.

3. **`admin-notifications` Function:**
   - Test `POST /`: Unauthenticated request returns `401 Unauthorized`.
   - Test `OPTIONS /`: Preflight request returns HTTP 200 with `corsHeaders`.

4. **`admin-entities` Function:**
   - Test `GET /groups`: Returns group list.
   - Test `POST /groups`: Input with whitespace-only `code` returns `400 Bad Request`.

---

## 4. Verification & Command Integration

Add test script to `package.json`:
```json
"scripts": {
  "test": "vitest run"
}
```

Verification command: `npm test`
Expected result: All tests pass with zero failures.
