# Denter Supabase Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a lightweight, high-performance Supabase backend for Denter with PostgreSQL RLS, RBAC authentication (`super_admin` approval gate for `delegate` accounts), Deno Edge Functions for server-side mutations, and RPC functions for sub-10ms public schedule streaming.

**Architecture:** Public student schedule views query PostgreSQL directly via optimized SQL RPC procedure `get_schedule_stream`. All administrative mutations and auth management are executed securely via Deno Edge Functions using Supabase Auth JWT bearer verification. Migrations, SQL execution, Edge Function deployment, and type generation are managed through the Supabase MCP server.

**Tech Stack:** Supabase (PostgreSQL, Row Level Security, Auth, Edge Functions/Deno, Realtime), TypeScript, React 19, Vite, Supabase MCP Server.

## Global Constraints

- Database schema must strictly enforce foreign key integrity and zero unnecessary fields (`student_count`, `email`, `phone`, `building`, `capacity`, `room_type`, `is_hero`, `is_crucial`, `time_label` removed).
- Anonymous public users can only `SELECT` published schedule data and active notifications. All `INSERT`, `UPDATE`, and `DELETE` requests are handled by Edge Functions with Service Role access after JWT RBAC verification.
- Initial `super_admin` account created manually / via seed migration. New delegates register as `pending` and must be validated by `super_admin` before performing CRUD actions.
- Edge functions handle preflight CORS, Bearer token verification, payload validation, and standardized error responses.

---

### Task 1: Database Migration & RLS Schema Setup

**Files:**
- Create: `supabase/migrations/20260805000000_denter_backend_schema.sql`
- Test: Database schema verification via Supabase MCP `list_tables` and `execute_sql`

**Interfaces:**
- Consumes: None
- Produces: PostgreSQL tables (`user_profiles`, `groups`, `professors`, `locations`, `sessions`, `session_groups`, `notifications`), indexes, RLS policies, and RPC function `get_schedule_stream`.

- [ ] **Step 1: Write migration SQL file**

Write `supabase/migrations/20260805000000_denter_backend_schema.sql` containing all table definitions, indexes, RLS policies, and `get_schedule_stream` RPC function.

- [ ] **Step 2: Apply migration using Supabase MCP apply_migration or execute_sql**

Execute the migration against the Supabase database using `call_mcp_tool(ServerName: "supabase", ToolName: "apply_migration" | "execute_sql")`.

- [ ] **Step 3: Verify table creation using Supabase MCP list_tables**

Verify that all 7 tables (`user_profiles`, `groups`, `professors`, `locations`, `sessions`, `session_groups`, `notifications`) are created and healthy.

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations/20260805000000_denter_backend_schema.sql
git commit -m "feat(db): add initial Supabase schema migration with RLS and RPC function"
```

---

### Task 2: Shared Edge Function Utilities & Auth Middleware

**Files:**
- Create: `supabase/functions/_shared/cors.ts`
- Create: `supabase/functions/_shared/supabaseClient.ts`
- Create: `supabase/functions/_shared/authMiddleware.ts`

**Interfaces:**
- Consumes: Supabase Environment variables (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`)
- Produces: `corsHeaders`, `createAdminClient()`, `requireAuth()`, `requireActiveUser()`, `requireSuperAdmin()`

- [ ] **Step 1: Create CORS helper (`supabase/functions/_shared/cors.ts`)**

Define and export `corsHeaders` (Access-Control-Allow-Origin, Access-Control-Allow-Headers, Access-Control-Allow-Methods).

- [ ] **Step 2: Create Supabase Admin client helper (`supabase/functions/_shared/supabaseClient.ts`)**

Initialize and export `createAdminClient()` using `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

- [ ] **Step 3: Create Auth & RBAC Middleware (`supabase/functions/_shared/authMiddleware.ts`)**

Implement `verifyAuthHeader(req)` to extract Bearer token, query `user_profiles` table, and return user profile context (`id`, `email`, `role`, `status`). Handle 401 (missing/invalid token) and 403 (pending or rejected status / non-admin role).

- [ ] **Step 4: Commit**

```bash
git add supabase/functions/_shared/
git commit -m "feat(edge): add shared CORS headers, admin client, and auth/RBAC middleware"
```

---

### Task 3: Admin Auth Edge Function (`auth-admin`)

**Files:**
- Create: `supabase/functions/auth-admin/index.ts`
- Test: Deploy via Supabase MCP `deploy_edge_function`

**Interfaces:**
- Consumes: `_shared/cors.ts`, `_shared/authMiddleware.ts`, `_shared/supabaseClient.ts`
- Produces: `auth-admin` Edge Function endpoints (`/register`, `/login`, `/delegates`, `/delegates/:id/approve`, `/delegates/:id/reject`)

- [ ] **Step 1: Write auth-admin Deno function**

Implement handling for HTTP preflight OPTIONS, `POST /register` (creates user in auth.users and pending in user_profiles), `POST /login` (verifies credentials + active status), `GET /delegates` (requires super_admin), `PATCH /delegates/:id/approve` (requires super_admin), and `PATCH /delegates/:id/reject` (requires super_admin).

- [ ] **Step 2: Deploy auth-admin using Supabase MCP deploy_edge_function**

Deploy `auth-admin` to Supabase using `call_mcp_tool(ServerName: "supabase", ToolName: "deploy_edge_function", Arguments: { name: "auth-admin" })`.

- [ ] **Step 3: Commit**

```bash
git add supabase/functions/auth-admin/
git commit -m "feat(edge): implement and deploy auth-admin edge function for RBAC and delegate approval"
```

---

### Task 4: Admin Sessions & Notifications Edge Functions (`admin-sessions`, `admin-notifications`)

**Files:**
- Create: `supabase/functions/admin-sessions/index.ts`
- Create: `supabase/functions/admin-notifications/index.ts`
- Test: Deploy via Supabase MCP `deploy_edge_function`

**Interfaces:**
- Consumes: `_shared/cors.ts`, `_shared/authMiddleware.ts`, `_shared/supabaseClient.ts`
- Produces: `admin-sessions` (POST, PUT, DELETE) and `admin-notifications` (POST, PUT, PATCH toggle, DELETE) Edge Functions.

- [ ] **Step 1: Write admin-sessions function**

Implement CRUD operations for schedule sessions with auto-generated session code `SES-XXXX` and atomic inserts into `session_groups`. Require active delegate or super_admin.

- [ ] **Step 2: Write admin-notifications function**

Implement CRUD operations and `/toggle` endpoint for promotion alerts. Require active delegate or super_admin.

- [ ] **Step 3: Deploy functions using Supabase MCP deploy_edge_function**

Deploy `admin-sessions` and `admin-notifications` using `call_mcp_tool(ServerName: "supabase", ToolName: "deploy_edge_function")`.

- [ ] **Step 4: Commit**

```bash
git add supabase/functions/admin-sessions/ supabase/functions/admin-notifications/
git commit -m "feat(edge): implement and deploy admin-sessions and admin-notifications edge functions"
```

---

### Task 5: Admin Entities Edge Function (`admin-entities`)

**Files:**
- Create: `supabase/functions/admin-entities/index.ts`
- Test: Deploy via Supabase MCP `deploy_edge_function`

**Interfaces:**
- Consumes: `_shared/cors.ts`, `_shared/authMiddleware.ts`, `_shared/supabaseClient.ts`
- Produces: `admin-entities` Edge Function handling CRUD for `groups`, `professors`, and `locations`.

- [ ] **Step 1: Write admin-entities function**

Implement handlers for `POST/PUT/DELETE /groups`, `POST/PUT/DELETE /professors`, and `POST/PUT/DELETE /locations`, including inline quick-create payloads.

- [ ] **Step 2: Deploy admin-entities using Supabase MCP deploy_edge_function**

Deploy `admin-entities` using `call_mcp_tool(ServerName: "supabase", ToolName: "deploy_edge_function")`.

- [ ] **Step 3: Commit**

```bash
git add supabase/functions/admin-entities/
git commit -m "feat(edge): implement and deploy admin-entities edge function for groups, professors, and locations"
```

---

### Task 6: Frontend Supabase Client & API Service Layer

**Files:**
- Create: `src/lib/supabase.ts`
- Create: `src/types/supabase.ts`
- Create: `src/services/api.ts`
- Modify: `package.json` (add `@supabase/supabase-js`)

**Interfaces:**
- Consumes: Supabase URL and Anon Key (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`), Edge Functions API.
- Produces: Typed Supabase client singleton, `api` service methods (`getScheduleStream`, `login`, `register`, `createSession`, `updateSession`, etc.).

- [ ] **Step 1: Install @supabase/supabase-js**

Run: `npm install @supabase/supabase-js`

- [ ] **Step 2: Generate TypeScript types via Supabase MCP generate_typescript_types**

Generate TypeScript database definitions and save to `src/types/supabase.ts`.

- [ ] **Step 3: Create Supabase Client singleton (`src/lib/supabase.ts`)**

Initialize Supabase client with environment variables and typed database interface.

- [ ] **Step 4: Create API Service (`src/services/api.ts`)**

Implement methods for:
- `fetchScheduleStream(groupCode)` -> RPC `get_schedule_stream`
- `fetchNotifications()` -> Table `notifications`
- Auth actions (`loginAdmin`, `registerDelegate`, `fetchPendingDelegates`, `approveDelegate`, `rejectDelegate`)
- Edge Function CRUD invocations (`createSession`, `updateSession`, `deleteSession`, `createNotification`, `toggleNotification`, `createLocation`, `createProfessor`).

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/lib/supabase.ts src/types/supabase.ts src/services/api.ts
git commit -m "feat(frontend): integrate Supabase client SDK and API service layer"
```

---

### Task 7: Frontend Realtime Hook & Auth UI Integration

**Files:**
- Create: `src/hooks/useRealtimeNotifications.ts`
- Modify: `src/App.tsx`
- Modify: `src/admin/components/PinGate.tsx` (replace PIN gate with Login / Register & Delegate RBAC view)

**Interfaces:**
- Consumes: `src/services/api.ts`, Supabase Realtime channel
- Produces: Realtime alert updates and authenticated delegate admin suite.

- [ ] **Step 1: Create Realtime hook (`src/hooks/useRealtimeNotifications.ts`)**

Implement hook subscribing to `postgres_changes` on table `notifications` for `is_active` updates.

- [ ] **Step 2: Update App.tsx and Admin Auth UI**

Wire public schedule streaming to `fetchScheduleStream()` with realtime notifications. Update PinGate/Admin login form to authenticate using `api.loginAdmin()` and show registration / delegate status feedback.

- [ ] **Step 3: Test build & type checking**

Run: `npm run build && npm run doctor`
Expected: Zero type errors, 100/100 React Doctor score.

- [ ] **Step 4: Commit**

```bash
git add src/hooks/useRealtimeNotifications.ts src/App.tsx src/admin/components/PinGate.tsx
git commit -m "feat(frontend): add realtime notification hook and integrate Supabase Auth in Admin suite"
```
