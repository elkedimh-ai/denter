import { describe, it, expect } from 'vitest';
import { supabase } from '../lib/supabase';
import type { RpcScheduleStreamItem } from '../types/supabase';

describe('Database & RLS Integration Tests', () => {
  it('1. get_schedule_stream RPC function returns array data structure with valid schema', async () => {
    const { data, error } = await supabase.rpc('get_schedule_stream', { p_group_code: null, p_from: null, p_to: null });

    expect(error).toBeNull();
    expect(Array.isArray(data)).toBe(true);

    const streamData = data as unknown as RpcScheduleStreamItem[];
    if (streamData.length > 0) {
      const item = streamData[0];
      const requiredFields: (keyof RpcScheduleStreamItem)[] = [
        'id',
        'code',
        'title',
        'type',
        'start_time',
        'end_time',
        'status',
        'groups',
      ];
      for (const field of requiredFields) {
        expect(item).toHaveProperty(field);
      }
      expect(Array.isArray(item.groups)).toBe(true);
    } else {
      expect(streamData).toEqual([]);
    }
  });

  it('2. Public SELECT allowed on groups, professors, locations, sessions, session_groups', async () => {
    const tables = ['groups', 'professors', 'locations', 'sessions', 'session_groups'] as const;

    for (const table of tables) {
      const { data, error } = await supabase.from(table).select('*');
      expect(error, `Failed to SELECT from ${table}: ${error?.message}`).toBeNull();
      expect(Array.isArray(data)).toBe(true);
    }
  });

  it('3. Direct anonymous INSERT on sessions fails with RLS / permission error', async () => {
    const { error } = await supabase.from('sessions').insert({
      code: 'UNAUTH-TEST-SESSION',
      title: 'Unauthorized Test Session',
      type: 'lecture',
      start_time: new Date().toISOString(),
      end_time: new Date().toISOString(),
    });

    expect(error).not.toBeNull();
    if (error) {
      const isPermissionError =
        error.code === '42501' ||
        (error as { status?: number }).status === 401 ||
        (error as { status?: number }).status === 403 ||
        error.message.toLowerCase().includes('policy') ||
        error.message.toLowerCase().includes('permission') ||
        error.message.toLowerCase().includes('row-level security');
      expect(isPermissionError).toBe(true);
    }
  });

  it('4. Direct anonymous UPDATE on notifications fails with RLS / permission error', async () => {
    // Fetch an existing notification record ID to target a real existing row
    const { data: existingNotifications } = await supabase
      .from('notifications')
      .select('id, title')
      .limit(1);

    const hasRow = existingNotifications && existingNotifications.length > 0;
    const targetId = hasRow ? existingNotifications[0].id : '00000000-0000-0000-0000-000000000000';
    const originalTitle = hasRow ? existingNotifications[0].title : null;

    const { data: updatedData, error } = await supabase
      .from('notifications')
      .update({ title: 'Unauthorized Update' })
      .eq('id', targetId)
      .select();

    if (error) {
      const isPermissionError =
        error.code === '42501' ||
        (error as { status?: number }).status === 401 ||
        (error as { status?: number }).status === 403 ||
        error.message.toLowerCase().includes('policy') ||
        error.message.toLowerCase().includes('permission') ||
        error.message.toLowerCase().includes('row-level security');
      expect(isPermissionError).toBe(true);
    } else {
      // In PostgREST / Supabase RLS, anonymous update queries on existing rows are filtered by RLS (0 rows updated)
      expect(Array.isArray(updatedData)).toBe(true);
      expect(updatedData?.length).toBe(0);

      // Verify the record's title was NOT changed in the database
      if (hasRow && originalTitle) {
        const { data: checkData } = await supabase
          .from('notifications')
          .select('title')
          .eq('id', targetId)
          .single();
        expect(checkData?.title).toBe(originalTitle);
      }
    }
  });

  it('5. Inactive notifications (is_active = false) are not returned in public SELECT queries on notifications', async () => {
    const { data, error } = await supabase.from('notifications').select('*');

    expect(error).toBeNull();
    expect(Array.isArray(data)).toBe(true);

    if (data) {
      const hasInactive = data.some((n: { is_active: boolean }) => n.is_active === false);
      expect(hasInactive).toBe(false);
    }
  });

  it('6. user_profiles denies unauthenticated SELECT queries', async () => {
    const { data, error } = await supabase.from('user_profiles').select('*');

    // RLS policy: TO authenticated USING (id = auth.uid() OR is_active_admin())
    // Anonymous/unauthenticated users are rejected by RLS or return empty data because role is anon
    if (error) {
      const isDenied =
        error.code === '42501' ||
        (error as { status?: number }).status === 401 ||
        (error as { status?: number }).status === 403 ||
        error.message.toLowerCase().includes('permission') ||
        error.message.toLowerCase().includes('policy');
      expect(isDenied).toBe(true);
    } else {
      // Unauthenticated query returns zero rows due to RLS filter
      expect(data).toEqual([]);
    }
  });
});
