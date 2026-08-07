import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { MOCK_SESSIONS, MOCK_NOTIFICATIONS, MOCK_GROUPS, MOCK_PROFESSORS, MOCK_LOCATIONS } from '../data/mockSchedule';
import type { Session } from '../types/schedule';
import type { SessionType, SessionStatus, NotificationType, RpcScheduleStreamItem } from '../types/supabase';
import { cacheManager } from './cache';

export { MOCK_SESSIONS, MOCK_NOTIFICATIONS, MOCK_GROUPS, MOCK_PROFESSORS, MOCK_LOCATIONS };

// Parameter types for Auth actions
export interface LoginParams {
  email: string;
  password: string;
}

export interface RegisterParams {
  email: string;
  password: string;
  full_name?: string;
}

// Parameter types for Session actions
export interface CreateSessionParams {
  title: string;
  type: SessionType;
  start_time: string;
  end_time: string;
  location_id?: string | null;
  professor_id?: string | null;
  description?: string | null;
  materials_needed?: string | null;
  status?: SessionStatus;
  group_ids?: string[];
}

export type UpdateSessionParams = Partial<CreateSessionParams>;

// Parameter types for Notification actions
export interface CreateNotificationParams {
  type?: NotificationType;
  badge: string;
  title: string;
  details: string;
  is_important?: boolean;
  is_active?: boolean;
}

export type UpdateNotificationParams = Partial<CreateNotificationParams>;

// Parameter types for Entities actions
export interface CreateGroupParams {
  code: string;
  name: string;
}

export interface CreateProfessorParams {
  name: string;
  department?: string;
}

export interface CreateLocationParams {
  name: string;
}

// Helper to invoke Supabase Edge Functions with consistent error handling
async function invokeFunction<T = any>(
  functionName: string,
  options?: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: any;
    headers?: Record<string, string>;
  }
): Promise<{ data: T | null; error: string | null }> {
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;

    // Is this an admin mutation/read endpoint?
    const isPublicAuthRoute = functionName === 'auth-admin/login' || functionName === 'auth-admin/register';
    if (!isPublicAuthRoute && !token) {
      return { data: null, error: 'Authentication required. Please sign in to the Admin Suite.' };
    }

    const headers: Record<string, string> = {
      ...(options?.headers || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await supabase.functions.invoke(functionName, {
      ...options,
      headers,
    });

    if (res.error) {
      let msg = res.error.message;
      if ('context' in res.error && (res.error as any).context && typeof (res.error as any).context.json === 'function') {
        try {
          const body = await (res.error as any).context.json();
          if (body && typeof body === 'object' && 'error' in body) {
            msg = body.error;
          }
        } catch {
          // ignore json parse error
        }
      } else if (res.data && typeof res.data === 'object' && 'error' in res.data) {
        msg = (res.data as { error: string }).error;
      }
      return { data: null, error: msg };
    }
    if (res.data && typeof res.data === 'object' && 'error' in res.data) {
      return { data: null, error: (res.data as { error: string }).error };
    }
    return { data: res.data as T, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error calling Edge Function';
    return { data: null, error: msg };
  }
}

/**
 * Helper to convert mock sessions into RpcScheduleStreamItem format (for offline demo mode).
 */
export function getMockScheduleStream(groupCode?: string): RpcScheduleStreamItem[] {
  let filtered: Session[] = MOCK_SESSIONS;
  if (groupCode && groupCode !== 'all') {
    filtered = MOCK_SESSIONS.filter(
      (s: Session) => s.groups.includes(groupCode) || s.groups.includes('group-promo')
    );
  }

  return filtered.map((s: Session) => ({
    id: s.id,
    code: s.code || `SES-${s.id}`,
    title: s.title,
    type: s.type,
    start_time: s.startDateObj ? s.startDateObj.toISOString() : new Date().toISOString(),
    end_time: s.startDateObj ? new Date(s.startDateObj.getTime() + 2 * 3600 * 1000).toISOString() : new Date().toISOString(),
    description: s.description || null,
    materials_needed: s.materialsNeeded || null,
    status: s.status,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    location_id: s.locationId || null,
    location_name: s.location || null,
    professor_id: s.professorId || null,
    professor_name: s.professor || null,
    professor_department: 'Dental Medicine',
    groups: s.groups,
  }));
}

export function rpcItemToSession(item: RpcScheduleStreamItem): Session {
  const startDate = item.start_time ? new Date(item.start_time) : undefined;
  const endDate = item.end_time ? new Date(item.end_time) : undefined;

  const formatTimeStr = (d?: Date) => {
    if (!d || isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const typeLabels: Record<string, string> = {
    tp: 'TP (Travaux Pratiques)',
    td: 'TD (Travaux Dirigés)',
    lecture: 'Cours / Amphi',
    exam: 'Contrôle / Partiel',
  };

  let dayLabel = 'Today';
  if (startDate && !isNaN(startDate.getTime())) {
    const today = new Date();
    if (startDate.toDateString() !== today.toDateString()) {
      dayLabel = startDate.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    }
  }

  return {
    id: item.id,
    code: item.code || `SES-${item.id}`,
    title: item.title,
    type: item.type,
    typeLabel: typeLabels[item.type] || item.type,
    groups: item.groups || [],
    startTime: formatTimeStr(startDate),
    endTime: formatTimeStr(endDate),
    startDateObj: startDate,
    dayLabel,
    locationId: item.location_id || '',
    professorId: item.professor_id || '',
    location: item.location_name || undefined,
    professor: item.professor_name || undefined,
    description: item.description || '',
    materialsNeeded: item.materials_needed || undefined,
    status: item.status,
  };
}

// ----------------------------------------------------------------------
// Public / Reader API Methods
// ----------------------------------------------------------------------

/**
 * Helper to compute 1-week rolling window starting from today to today + 7 days (23:59:59.999)
 */
export function getWeekRangeISO(startDate: Date = new Date()): { fromIso: string; toIso: string } {
  const from = new Date(startDate);
  from.setHours(0, 0, 0, 0);

  const to = new Date(from);
  to.setDate(from.getDate() + 7);
  to.setHours(23, 59, 59, 999);

  return {
    fromIso: from.toISOString(),
    toIso: to.toISOString(),
  };
}

/**
 * Helper to compute 42-day calendar grid boundary for a given year & month (0-indexed)
 */
export function getCalendarGridRangeISO(year: number, month: number): { fromIso: string; toIso: string } {
  const firstOfMonth = new Date(year, month, 1);
  const day = firstOfMonth.getDay();
  const firstDayOffset = day === 0 ? 6 : day - 1; // Mon=0 .. Sun=6

  const from = new Date(year, month, 1 - firstDayOffset, 0, 0, 0, 0);

  const to = new Date(from);
  to.setDate(from.getDate() + 41);
  to.setHours(23, 59, 59, 999);

  return {
    fromIso: from.toISOString(),
    toIso: to.toISOString(),
  };
}

/**
 * Fetch schedule stream calling get_schedule_stream RPC.
 * Optional fromIso and toIso parameters constrain returned sessions to a date window.
 */
export async function fetchScheduleStream(
  groupCode?: string,
  fromIso?: string,
  toIso?: string
): Promise<{ data: RpcScheduleStreamItem[]; error: string | null }> {
  if (!isSupabaseConfigured) {
    return { data: [], error: 'Supabase client is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
  }
  try {
    const { data, error } = await supabase.rpc('get_schedule_stream', {
      p_group_code: groupCode || null,
      p_from: fromIso || null,
      p_to: toIso || null,
    });
    if (error) {
      return { data: [], error: error.message };
    }
    return { data: (data as unknown as RpcScheduleStreamItem[]) || [], error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Exception in fetchScheduleStream';
    return { data: [], error: msg };
  }
}

/**
 * Fetch active notifications.
 * DEMO NOTE: Automatic mock data fallback is unlinked for production.
 * To manually re-link mock data for offline demo purposes, return MOCK_NOTIFICATIONS below.
 */
export async function fetchNotifications() {
  if (!isSupabaseConfigured) {
    // DEMO MANUAL OPTION: return { data: MOCK_NOTIFICATIONS, error: null };
    return { data: [], error: 'Supabase client is not configured.' };
  }
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      // DEMO MANUAL OPTION: return { data: MOCK_NOTIFICATIONS, error: null };
      return { data: [], error: error.message };
    }
    return { data: data || [], error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Exception in fetchNotifications';
    // DEMO MANUAL OPTION: return { data: MOCK_NOTIFICATIONS, error: null };
    return { data: [], error: msg };
  }
}

// ----------------------------------------------------------------------
// Cached Student UI API Methods
// ----------------------------------------------------------------------

export const STUDENT_CACHE_TTLS = {
  SCHEDULE: 5 * 60 * 1000,    // 5 minutes
  NOTIFICATIONS: 3 * 60 * 1000, // 3 minutes
  GROUPS: 15 * 60 * 1000,     // 15 minutes
};

export async function fetchScheduleStreamCached(
  groupCode?: string,
  options?: { forceRefresh?: boolean; onRevalidate?: (data: RpcScheduleStreamItem[]) => void }
): Promise<{ data: RpcScheduleStreamItem[]; error: string | null }> {
  const cacheKey = `schedule_stream:${groupCode || 'all'}`;
  try {
    const data = await cacheManager.fetchWithCache<RpcScheduleStreamItem[]>(
      cacheKey,
      async () => {
        const res = await fetchScheduleStream(groupCode);
        if (res.error) throw new Error(res.error);
        return res.data || [];
      },
      STUDENT_CACHE_TTLS.SCHEDULE,
      (freshData) => {
        if (options?.onRevalidate) options.onRevalidate(freshData);
      },
      options?.forceRefresh
    );
    return { data, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Exception in fetchScheduleStreamCached';
    return { data: [], error: msg };
  }
}

export async function fetchScheduleStreamWeekCached(
  groupCode?: string,
  options?: { forceRefresh?: boolean; onRevalidate?: (data: RpcScheduleStreamItem[]) => void }
): Promise<{ data: RpcScheduleStreamItem[]; error: string | null }> {
  const { fromIso, toIso } = getWeekRangeISO();
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const cacheKey = `schedule_stream_week:${groupCode || 'all'}:${todayStr}`;

  try {
    const data = await cacheManager.fetchWithCache<RpcScheduleStreamItem[]>(
      cacheKey,
      async () => {
        const res = await fetchScheduleStream(groupCode, fromIso, toIso);
        if (res.error) throw new Error(res.error);
        return res.data || [];
      },
      STUDENT_CACHE_TTLS.SCHEDULE,
      (freshData) => {
        if (options?.onRevalidate) options.onRevalidate(freshData);
      },
      options?.forceRefresh
    );
    return { data, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Exception in fetchScheduleStreamWeekCached';
    return { data: [], error: msg };
  }
}

export async function fetchScheduleStreamMonthCached(
  groupCode?: string,
  year?: number,
  month?: number,
  options?: { forceRefresh?: boolean; onRevalidate?: (data: RpcScheduleStreamItem[]) => void }
): Promise<{ data: RpcScheduleStreamItem[]; error: string | null }> {
  const y = year ?? new Date().getFullYear();
  const m = month ?? new Date().getMonth();
  const { fromIso, toIso } = getCalendarGridRangeISO(y, m);
  const cacheKey = `schedule_stream_month:${groupCode || 'all'}:${y}-${m}`;

  try {
    const data = await cacheManager.fetchWithCache<RpcScheduleStreamItem[]>(
      cacheKey,
      async () => {
        const res = await fetchScheduleStream(groupCode, fromIso, toIso);
        if (res.error) throw new Error(res.error);
        return res.data || [];
      },
      STUDENT_CACHE_TTLS.SCHEDULE,
      (freshData) => {
        if (options?.onRevalidate) options.onRevalidate(freshData);
      },
      options?.forceRefresh
    );
    return { data, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Exception in fetchScheduleStreamMonthCached';
    return { data: [], error: msg };
  }
}

export async function fetchNotificationsCached(
  options?: { forceRefresh?: boolean; onRevalidate?: (data: any[]) => void }
): Promise<{ data: any[]; error: string | null }> {
  const cacheKey = 'notifications';
  try {
    const data = await cacheManager.fetchWithCache<any[]>(
      cacheKey,
      async () => {
        const res = await fetchNotifications();
        if (res.error) throw new Error(res.error);
        return res.data || [];
      },
      STUDENT_CACHE_TTLS.NOTIFICATIONS,
      (freshData) => {
        if (options?.onRevalidate) options.onRevalidate(freshData);
      },
      options?.forceRefresh
    );
    return { data, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Exception in fetchNotificationsCached';
    return { data: [], error: msg };
  }
}

export async function fetchGroupsCached(
  options?: { forceRefresh?: boolean; onRevalidate?: (data: any[]) => void }
): Promise<{ data: any[]; error: string | null }> {
  const cacheKey = 'groups';
  try {
    const data = await cacheManager.fetchWithCache<any[]>(
      cacheKey,
      async () => {
        const res = await fetchGroups();
        if (res.error) throw new Error(res.error);
        return res.data || [];
      },
      STUDENT_CACHE_TTLS.GROUPS,
      (freshData) => {
        if (options?.onRevalidate) options.onRevalidate(freshData);
      },
      options?.forceRefresh
    );
    return { data, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Exception in fetchGroupsCached';
    return { data: [], error: msg };
  }
}

// ----------------------------------------------------------------------
// Auth Edge Function Invocations (auth-admin)
// ----------------------------------------------------------------------

export async function loginAdmin(params: LoginParams) {
  return invokeFunction('auth-admin/login', { method: 'POST', body: params });
}

export async function registerDelegate(params: RegisterParams) {
  return invokeFunction('auth-admin/register', { method: 'POST', body: params });
}

export async function fetchPendingDelegates() {
  return invokeFunction('auth-admin/delegates', { method: 'GET' });
}

export async function approveDelegate(id: string) {
  return invokeFunction(`auth-admin/delegates/${id}/approve`, { method: 'PATCH' });
}

export async function rejectDelegate(id: string) {
  return invokeFunction(`auth-admin/delegates/${id}/reject`, { method: 'PATCH' });
}

// ----------------------------------------------------------------------
// Admin Sessions Edge Function Invocations (admin-sessions)
// ----------------------------------------------------------------------

export async function createSession(params: CreateSessionParams) {
  return invokeFunction('admin-sessions', { method: 'POST', body: params });
}

export async function updateSession(id: string, params: UpdateSessionParams) {
  return invokeFunction(`admin-sessions/${id}`, { method: 'PUT', body: params });
}

export async function deleteSession(id: string) {
  return invokeFunction(`admin-sessions/${id}`, { method: 'DELETE' });
}

// ----------------------------------------------------------------------
// Admin Notifications Edge Function Invocations (admin-notifications)
// ----------------------------------------------------------------------

export async function createNotification(params: CreateNotificationParams) {
  return invokeFunction('admin-notifications', { method: 'POST', body: params });
}

export async function updateNotification(id: string, params: UpdateNotificationParams) {
  return invokeFunction(`admin-notifications/${id}`, { method: 'PUT', body: params });
}

export async function toggleNotification(id: string) {
  return invokeFunction(`admin-notifications/${id}/toggle`, { method: 'PATCH' });
}

export async function deleteNotification(id: string) {
  return invokeFunction(`admin-notifications/${id}`, { method: 'DELETE' });
}

// ----------------------------------------------------------------------
// Admin Entities Edge Function Invocations (admin-entities)
// ----------------------------------------------------------------------

export async function fetchGroups() {
  if (!isSupabaseConfigured) {
    return { data: [], error: 'Supabase client is not configured.' };
  }
  try {
    const { data, error } = await supabase
      .from('groups')
      .select('*')
      .order('code');
    if (error) {
      return { data: [], error: error.message };
    }
    return { data: data || [], error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Exception in fetchGroups';
    return { data: [], error: msg };
  }
}

export async function createGroup(params: CreateGroupParams) {
  return invokeFunction('admin-entities/groups', { method: 'POST', body: params });
}

export async function updateGroup(id: string, params: Partial<CreateGroupParams>) {
  return invokeFunction(`admin-entities/groups/${id}`, { method: 'PUT', body: params });
}

export async function deleteGroup(id: string) {
  return invokeFunction(`admin-entities/groups/${id}`, { method: 'DELETE' });
}

export async function fetchProfessors() {
  if (!isSupabaseConfigured) {
    // DEMO MANUAL OPTION: return { data: MOCK_PROFESSORS, error: null };
    return { data: null, error: 'Supabase client is not configured.' };
  }
  return invokeFunction('admin-entities/professors', { method: 'GET' });
}

export async function createProfessor(params: CreateProfessorParams) {
  return invokeFunction('admin-entities/professors', { method: 'POST', body: params });
}

export async function updateProfessor(id: string, params: Partial<CreateProfessorParams>) {
  return invokeFunction(`admin-entities/professors/${id}`, { method: 'PUT', body: params });
}

export async function deleteProfessor(id: string) {
  return invokeFunction(`admin-entities/professors/${id}`, { method: 'DELETE' });
}

export async function fetchLocations() {
  if (!isSupabaseConfigured) {
    // DEMO MANUAL OPTION: return { data: MOCK_LOCATIONS, error: null };
    return { data: null, error: 'Supabase client is not configured.' };
  }
  return invokeFunction('admin-entities/locations', { method: 'GET' });
}

export async function createLocation(params: CreateLocationParams) {
  return invokeFunction('admin-entities/locations', { method: 'POST', body: params });
}

export async function updateLocation(id: string, params: Partial<CreateLocationParams>) {
  return invokeFunction(`admin-entities/locations/${id}`, { method: 'PUT', body: params });
}

export async function deleteLocation(id: string) {
  return invokeFunction(`admin-entities/locations/${id}`, { method: 'DELETE' });
}

// ----------------------------------------------------------------------
// Export Default API Service Object
// ----------------------------------------------------------------------

export const api = {
  fetchScheduleStream,
  fetchScheduleStreamCached,
  fetchScheduleStreamWeekCached,
  fetchScheduleStreamMonthCached,
  getWeekRangeISO,
  getCalendarGridRangeISO,
  fetchNotifications,
  fetchNotificationsCached,
  fetchGroupsCached,
  loginAdmin,
  registerDelegate,
  fetchPendingDelegates,
  approveDelegate,
  rejectDelegate,
  createSession,
  updateSession,
  deleteSession,
  createNotification,
  updateNotification,
  toggleNotification,
  deleteNotification,
  fetchGroups,
  createGroup,
  updateGroup,
  deleteGroup,
  fetchProfessors,
  createProfessor,
  updateProfessor,
  deleteProfessor,
  fetchLocations,
  createLocation,
  updateLocation,
  deleteLocation,
};
