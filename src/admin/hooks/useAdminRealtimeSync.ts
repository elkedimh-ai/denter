import { useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

const SYNC_TABLES = [
  'sessions',
  'session_groups',
  'notifications',
  'groups',
  'professors',
  'locations',
  'user_profiles',
] as const;

/**
 * Custom React hook that subscribes to Supabase postgres_changes on admin database tables:
 * sessions, session_groups, notifications, groups, professors, locations, user_profiles.
 *
 * Calls `onDataChange` debounced by 300ms when database changes occur.
 * Cleans up the realtime channel on unmount.
 */
export function useAdminRealtimeSync(onDataChange: () => void, debounceMs = 300) {
  const onDataChangeRef = useRef(onDataChange);

  useEffect(() => {
    onDataChangeRef.current = onDataChange;
  }, [onDataChange]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const handlePayload = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(() => {
        onDataChangeRef.current();
      }, debounceMs);
    };

    let channel = supabase.channel('admin_db_changes');

    SYNC_TABLES.forEach((table) => {
      channel = channel.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table,
        },
        handlePayload
      );
    });

    channel.subscribe();

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      supabase.removeChannel(channel);
    };
  }, [debounceMs]);
}

export default useAdminRealtimeSync;
