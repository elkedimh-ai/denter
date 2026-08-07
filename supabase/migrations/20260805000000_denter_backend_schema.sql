-- Migration: 20260805000000_denter_backend_schema.sql
-- Description: Initial Supabase backend schema for Denter platform
-- Includes tables, enums, indexes, RLS policies, and RPC function get_schedule_stream

-- 1. Custom Enum Types
CREATE TYPE user_role AS ENUM ('super_admin', 'delegate');
CREATE TYPE user_status AS ENUM ('pending', 'active', 'rejected');
CREATE TYPE session_type AS ENUM ('tp', 'td', 'lecture', 'exam');
CREATE TYPE session_status AS ENUM ('upcoming', 'ongoing', 'completed');
CREATE TYPE notification_type AS ENUM ('alert', 'warning', 'info');

-- 2. User Profiles Table (extending auth.users)
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role user_role NOT NULL DEFAULT 'delegate',
  status user_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Groups Table
CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Professors Table
CREATE TABLE professors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Locations Table
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Sessions Table
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  type session_type NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  professor_id UUID REFERENCES professors(id) ON DELETE SET NULL,
  description TEXT,
  materials_needed TEXT,
  status session_status NOT NULL DEFAULT 'upcoming',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Session Groups Junction Table
CREATE TABLE session_groups (
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  PRIMARY KEY (session_id, group_id)
);

-- 8. Notifications Table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type notification_type NOT NULL DEFAULT 'info',
  badge TEXT NOT NULL,
  title TEXT NOT NULL,
  details TEXT NOT NULL,
  is_important BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Performance B-Tree Indexes
CREATE INDEX idx_sessions_time_status ON sessions (start_time, status);
CREATE INDEX idx_sessions_location ON sessions (location_id);
CREATE INDEX idx_sessions_professor ON sessions (professor_id);
CREATE INDEX idx_session_groups_group ON session_groups (group_id);
CREATE INDEX idx_notifications_active ON notifications (is_active, created_at DESC);

-- 10. Helper function for RLS Admin Check
CREATE OR REPLACE FUNCTION is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
      AND status = 'active'
      AND role IN ('super_admin', 'delegate')
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_active_admin() TO anon, authenticated;

-- 11. RPC Function: get_schedule_stream
DROP FUNCTION IF EXISTS public.get_schedule_stream(text);

CREATE OR REPLACE FUNCTION get_schedule_stream(
  p_group_code TEXT DEFAULT NULL,
  p_from TIMESTAMPTZ DEFAULT NULL,
  p_to TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN COALESCE(
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', s.id,
          'code', s.code,
          'title', s.title,
          'type', s.type,
          'start_time', s.start_time,
          'end_time', s.end_time,
          'description', s.description,
          'materials_needed', s.materials_needed,
          'status', s.status,
          'created_at', s.created_at,
          'updated_at', s.updated_at,
          'location_id', s.location_id,
          'location_name', l.name,
          'professor_id', s.professor_id,
          'professor_name', p.name,
          'professor_department', p.department,
          'groups', COALESCE(
            (
              SELECT jsonb_agg(g.code)
              FROM session_groups sg
              JOIN groups g ON g.id = sg.group_id
              WHERE sg.session_id = s.id
            ),
            '[]'::jsonb
          )
        )
        ORDER BY s.start_time ASC
      )
      FROM sessions s
      LEFT JOIN locations l ON s.location_id = l.id
      LEFT JOIN professors p ON s.professor_id = p.id
      WHERE (
        p_group_code IS NULL 
        OR p_group_code = '' 
        OR p_group_code = 'all'
        OR EXISTS (
          SELECT 1 
          FROM session_groups sg
          JOIN groups g ON g.id = sg.group_id
          WHERE sg.session_id = s.id AND (g.code = p_group_code OR g.code = 'group-promo')
        )
      )
      AND (p_from IS NULL OR s.start_time >= p_from)
      AND (p_to IS NULL OR s.start_time <= p_to)
    ),
    '[]'::jsonb
  );
END;
$$;

-- 12. Enable Row Level Security (RLS) on all 7 tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE professors ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- 13. RLS SELECT Policies
CREATE POLICY "User profiles read self or admin" ON user_profiles FOR SELECT TO authenticated USING (id = auth.uid() OR is_active_admin());
CREATE POLICY "Public read access for groups" ON groups FOR SELECT TO public USING (true);
CREATE POLICY "Public read access for professors" ON professors FOR SELECT TO public USING (true);
CREATE POLICY "Public read access for locations" ON locations FOR SELECT TO public USING (true);
CREATE POLICY "Public read access for sessions" ON sessions FOR SELECT TO public USING (true);
CREATE POLICY "Public read access for session_groups" ON session_groups FOR SELECT TO public USING (true);
CREATE POLICY "Public read access for active notifications" ON notifications FOR SELECT TO public USING (is_active = true OR is_active_admin());

-- 14. RLS Direct Write Restrictions (Blocked for public/anon; restricted to active admins)
CREATE POLICY "Admin write access for groups" ON groups FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "Admin write access for professors" ON professors FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "Admin write access for locations" ON locations FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "Admin write access for sessions" ON sessions FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "Admin write access for session_groups" ON session_groups FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "Admin write access for notifications" ON notifications FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "User profiles self update or admin access" ON user_profiles FOR ALL TO authenticated USING (id = auth.uid() OR is_active_admin()) WITH CHECK (id = auth.uid() OR is_active_admin());
