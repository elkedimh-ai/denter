# Supabase Database & Edge Functions Integration Tests Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an automated TypeScript integration test suite for Denter's Supabase PostgreSQL database, RLS security policies, RPC function `get_schedule_stream`, and Deno Edge Functions API endpoints on dedicated branch `test/supabase-database-tests`.

**Architecture:** Integration tests run via `vitest` in Node.js/TypeScript using `@supabase/supabase-js`. `database.test.ts` asserts RPC outputs, public RLS select grants, mutation blocks, and profile privacy. `edge-functions.test.ts` asserts CORS preflight responses, unauthenticated blocks, and auth payload validation.

**Tech Stack:** Vitest, TypeScript, `@supabase/supabase-js`, React 19, Vite.

## Global Constraints

- All work must take place on branch `test/supabase-database-tests`.
- Tests must pass cleanly when executed via `npm test` (`vitest run`).
- No mock data should obscure real database RPC signature assertion or RLS policy behavior.

---

### Task 1: Vitest Setup & Configuration

**Files:**
- Create/Modify: `package.json`
- Modify: `vite.config.ts`
- Test: `npm test` runner verification

**Interfaces:**
- Consumes: Vite configuration
- Produces: `npm test` script executing `vitest run`

- [ ] **Step 1: Install vitest devDependency**

Run: `npm install -D vitest`

- [ ] **Step 2: Update package.json scripts**

Add `"test": "vitest run"` under `scripts` in `package.json`.

- [ ] **Step 3: Update vite.config.ts for Vitest**

Add `/// <reference types="vitest" />` and test configuration options (`test: { globals: true, environment: 'node' }`) to `vite.config.ts`.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json vite.config.ts
git commit -m "feat(test): install and configure Vitest test runner"
```

---

### Task 2: Database & RLS Integration Tests (`src/tests/database.test.ts`)

**Files:**
- Create: `src/tests/database.test.ts`
- Test: `npx vitest run src/tests/database.test.ts`

**Interfaces:**
- Consumes: `@supabase/supabase-js`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- Produces: Integration tests verifying `get_schedule_stream` RPC function, public RLS SELECT policies, RLS write blocks, and inactive notification filtering.

- [ ] **Step 1: Write database.test.ts**

Implement tests for:
1. `get_schedule_stream` RPC function output format and array structure.
2. Public `SELECT` access on `groups`, `professors`, `locations`, `sessions`, `session_groups`.
3. RLS write restriction: Direct anonymous `INSERT` into `sessions` returns permission error.
4. RLS write restriction: Direct anonymous `UPDATE` on `notifications` returns permission error.
5. Inactive notifications (`is_active = false`) are excluded from public select queries.
6. `user_profiles` blocks unauthenticated reads.

- [ ] **Step 2: Run test suite**

Run: `npx vitest run src/tests/database.test.ts`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/tests/database.test.ts
git commit -m "test(db): add PostgreSQL RPC and RLS policy integration tests"
```

---

### Task 3: Edge Functions Integration Tests (`src/tests/edge-functions.test.ts`)

**Files:**
- Create: `src/tests/edge-functions.test.ts`
- Test: `npx vitest run src/tests/edge-functions.test.ts`

**Interfaces:**
- Consumes: Supabase Edge Functions endpoints (`auth-admin`, `admin-sessions`, `admin-notifications`, `admin-entities`)
- Produces: API integration tests verifying CORS preflight, auth validation, and endpoint security.

- [ ] **Step 1: Write edge-functions.test.ts**

Implement tests for:
1. `auth-admin`: Delegate registration payload handling & status response.
2. `auth-admin`: Pending user login attempt returning 403 Forbidden.
3. `admin-sessions`: Unauthenticated POST request returning 401 Unauthorized.
4. `admin-sessions`: CORS OPTIONS preflight returning 200 with `Access-Control-Allow-Origin`.
5. `admin-notifications`: Unauthenticated POST request returning 401 Unauthorized.
6. `admin-entities`: GET `/groups` returning active group records.

- [ ] **Step 2: Run test suite**

Run: `npx vitest run src/tests/edge-functions.test.ts`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/tests/edge-functions.test.ts
git commit -m "test(edge): add Edge Functions API integration tests"
```

---

### Task 4: Full Suite Verification & Final Check

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Run complete test suite**

Run: `npm test`
Expected: 100% test pass rate across database and edge function suites.

- [ ] **Step 2: Run type check and build**

Run: `npm run build && npm run doctor`
Expected: 0 errors, 100/100 React Doctor score.

- [ ] **Step 3: Commit and push test branch**

```bash
git push -u origin test/supabase-database-tests
```
