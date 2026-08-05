# Technical Design Spec: Denter Supabase Backend

**Date:** 2026-08-05  
**Status:** Approved  
**Scope:** Supabase Database Schema, Row Level Security (RLS), Role-Based Access Control (RBAC), Deno Edge Functions, and Supabase MCP Migration Integration.

---

## 1. Executive Summary

Denter's backend will be built entirely on Supabase. It provides:
1. **Zero-friction public streaming** for dental students (fast, direct PostgreSQL RPC reads with public RLS policies).
2. **Multi-tiered RBAC Security**:
   - `super_admin`: Initial manually created account with full administrative rights and delegate account approval capabilities.
   - `delegate`: Registered promotion delegates/faculty who can CRUD sessions, notifications, groups, professors, and locations once approved by `super_admin`.
   - `pending`: Newly registered accounts blocked from database mutations until approved.
   - `anon`: Public students (read-only access).
3. **Server-Side Mutation via Deno Edge Functions**: All administrative data changes (CRUD) and auth actions are validated and processed in Edge Functions using Supabase JWT Bearer authentication.
4. **Supabase MCP Server Integration**: Deployment, migrations, SQL execution, and TypeScript type generation managed via the Supabase MCP server.

---

## 2. PostgreSQL Schema & Database Architecture

### 2.1 Relational Tables

```sql
-- 1. User Profiles (Extends auth.users for RBAC)
CREATE TABLE public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'delegate' CHECK (role IN ('super_admin', 'delegate')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Groups Table
CREATE TABLE public.groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Professors Table
CREATE TABLE public.professors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Locations Table
CREATE TABLE public.locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Sessions Table
CREATE TABLE public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('tp', 'td', 'lecture', 'exam')),
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL,
  professor_id UUID REFERENCES public.professors(id) ON DELETE SET NULL,
  description TEXT,
  materials_needed TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Session Groups Junction Table (Multi-group targeting)
CREATE TABLE public.session_groups (
  session_id UUID REFERENCES public.sessions(id) ON DELETE CASCADE,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  PRIMARY KEY (session_id, group_id)
);

-- 7. Notifications Table
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('alert', 'warning', 'info')),
  badge TEXT NOT NULL,
  title TEXT NOT NULL,
  details TEXT NOT NULL,
  is_important BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 2.2 Performance Indexes & Read Optimization

```sql
-- Indexes for fast filtering and foreign key joins
CREATE INDEX idx_sessions_time_status ON public.sessions (start_time, status);
CREATE INDEX idx_sessions_location ON public.sessions (location_id);
CREATE INDEX idx_sessions_professor ON public.sessions (professor_id);
CREATE INDEX idx_session_groups_group ON public.session_groups (group_id);
CREATE INDEX idx_notifications_active ON public.notifications (is_active, created_at DESC);

-- RPC Stored Procedure for sub-10ms aggregated schedule fetching
CREATE OR REPLACE FUNCTION public.get_schedule_stream(p_group_code TEXT DEFAULT NULL)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN (
    SELECT COALESCE(jsonb_agg(
      jsonb_build_object(
        'id', s.id,
        'code', s.code,
        'title', s.title,
        'type', s.type,
        'startTime', s.start_time,
        'endTime', s.end_time,
        'locationId', s.location_id,
        'location', l.name,
        'professorId', s.professor_id,
        'professor', p.name,
        'description', s.description,
        'materialsNeeded', s.materials_needed,
        'status', s.status,
        'groups', (
          SELECT COALESCE(jsonb_agg(g.code), '[]'::jsonb)
          FROM public.session_groups sg
          JOIN public.groups g ON g.id = sg.group_id
          WHERE sg.session_id = s.id
        )
      ) ORDER BY s.start_time ASC
    ), '[]'::jsonb)
    FROM public.sessions s
    LEFT JOIN public.locations l ON l.id = s.location_id
    LEFT JOIN public.professors p ON p.id = s.professor_id
    WHERE (
      p_group_code IS NULL 
      OR EXISTS (
        SELECT 1 FROM public.session_groups sg2
        JOIN public.groups g2 ON g2.id = sg2.group_id
        WHERE sg2.session_id = s.id AND g2.code = p_group_code
      )
    )
  );
END;
$$;
```

### 2.3 Row Level Security (RLS) Policies

```sql
-- Enable RLS on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
CREATE POLICY "Public Read Groups" ON public.groups FOR SELECT USING (true);
CREATE POLICY "Public Read Professors" ON public.professors FOR SELECT USING (true);
CREATE POLICY "Public Read Locations" ON public.locations FOR SELECT USING (true);
CREATE POLICY "Public Read Sessions" ON public.sessions FOR SELECT USING (true);
CREATE POLICY "Public Read Session Groups" ON public.session_groups FOR SELECT USING (true);
CREATE POLICY "Public Read Notifications" ON public.notifications FOR SELECT USING (is_active = true);

-- Block Direct Anonymous & User Writes (Edge Functions write using Service Role)
-- No INSERT / UPDATE / DELETE policies created for anon/authenticated roles.
```

---

## 3. Auth & Edge Functions Architecture

### 3.1 Deno Edge Functions Structure (`supabase/functions/`)

1. **`auth-admin`**
   - `POST /register`: Registers new user in `auth.users`, creates `user_profiles` record (`role = 'delegate'`, `status = 'pending'`).
   - `POST /login`: Verifies user credentials & confirms `user_profiles.status === 'active'`. Returns JWT access token.
   - `GET /delegates`: Listed for `super_admin` only.
   - `PATCH /delegates/:id/approve`: (`super_admin` only) Sets status to `'active'`.
   - `PATCH /delegates/:id/reject`: (`super_admin` only) Sets status to `'rejected'`.

2. **`admin-sessions`**
   - `POST /`: Validates input, generates session code `SES-XXXX`, inserts `sessions` and `session_groups`. Requires active delegate or super_admin.
   - `PUT /:id`: Updates session details & syncs `session_groups`.
   - `DELETE /:id`: Deletes session.

3. **`admin-notifications`**
   - `POST /`: Creates announcement.
   - `PUT /:id`: Updates announcement.
   - `PATCH /:id/toggle`: Toggles `is_active` state.
   - `DELETE /:id`: Deletes announcement.

4. **`admin-entities`**
   - Handles CRUD for `groups`, `professors`, and `locations` (including inline creation during session editing).

### 3.2 Shared Edge Middleware (`supabase/functions/_shared/`)
- `cors.ts`: Standardized preflight and access control headers.
- `authMiddleware.ts`: Verifies JWT bearer token against `user_profiles` table, enforcing active status and role requirements (`super_admin` vs `delegate`).

---

## 4. Supabase MCP Migration Workflow

1. Schema SQL migrations will be created in `supabase/migrations/` and applied using Supabase MCP `apply_migration` or `execute_sql`.
2. Deno Edge Functions deployed using Supabase MCP `deploy_edge_function`.
3. TypeScript definitions generated via `generate_typescript_types` to ensure strict type safety across the frontend.

---

## 5. Verification & Testing Plan

1. **Schema & Migration Verification:** Execute migrations and verify tables via `list_tables`.
2. **Security & RLS Verification:** Execute direct `INSERT` via unauthenticated client to confirm `403 Forbidden`.
3. **RBAC Flow Verification:**
   - Register delegate → confirm pending status & failed login attempt.
   - Seed super_admin → approve delegate.
   - Confirm approved delegate can create/update/delete sessions and notifications.
   - Confirm delegate cannot invoke delegate management endpoints.
4. **Performance Verification:** Verify `get_schedule_stream` RPC returns pre-joined JSON with zero client overhead.
