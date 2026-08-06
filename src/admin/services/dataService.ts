import { api } from '../../services/api';
import { Session, NotificationItem, Group, Professor, LocationItem } from '../../types/schedule';
import type { RpcScheduleStreamItem } from '../../types/supabase';
import { MOCK_SESSIONS, MOCK_NOTIFICATIONS, MOCK_GROUPS, MOCK_LOCATIONS, MOCK_PROFESSORS } from '../../data/mockSchedule';
import { parseSessionStartDate } from '../components/sessionFormHelpers';

export interface DataService {
  sessions: {
    getAll: () => Promise<Session[]>;
    create: (data: Omit<Session, 'id'>) => Promise<Session>;
    update: (id: string, data: Partial<Session>) => Promise<Session>;
    delete: (id: string) => Promise<void>;
  };
  notifications: {
    getAll: () => Promise<NotificationItem[]>;
    create: (data: Omit<NotificationItem, 'id'>) => Promise<NotificationItem>;
    update: (id: string, data: Partial<NotificationItem>) => Promise<NotificationItem>;
    delete: (id: string) => Promise<void>;
  };
  groups: {
    getAll: () => Promise<Group[]>;
    create: (data: Omit<Group, 'id'> & { id?: string }) => Promise<Group>;
    update: (id: string, data: Partial<Group>) => Promise<Group>;
    delete: (id: string) => Promise<void>;
  };
  professors: {
    getAll: () => Promise<Professor[]>;
    create: (data: Omit<Professor, 'id'>) => Promise<Professor>;
    update: (id: string, data: Partial<Professor>) => Promise<Professor>;
    delete: (id: string) => Promise<void>;
  };
  locations: {
    getAll: () => Promise<LocationItem[]>;
    create: (data: Omit<LocationItem, 'id'>) => Promise<LocationItem>;
    update: (id: string, data: Partial<LocationItem>) => Promise<LocationItem>;
    delete: (id: string) => Promise<void>;
  };
}

function rpcItemToSession(item: RpcScheduleStreamItem): Session {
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

function rawSessionToSession(raw: any, inputData?: Partial<Session>): Session {
  const startDate = raw.start_time
    ? new Date(raw.start_time)
    : parseSessionStartDate(inputData?.date, inputData?.startTime, inputData?.startDateObj);
  const endDate = raw.end_time ? new Date(raw.end_time) : undefined;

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

  let dayLabel = inputData?.dayLabel || 'Today';
  if (startDate && !isNaN(startDate.getTime())) {
    const today = new Date();
    if (startDate.toDateString() !== today.toDateString()) {
      dayLabel = startDate.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    }
  }

  return {
    id: raw.id,
    code: raw.code || inputData?.code || `SES-${raw.id}`,
    title: raw.title,
    type: raw.type,
    typeLabel: typeLabels[raw.type] || raw.type,
    groups: raw.group_ids || inputData?.groups || [],
    startTime: inputData?.startTime || formatTimeStr(startDate),
    endTime: inputData?.endTime || formatTimeStr(endDate),
    startDateObj: startDate,
    date: inputData?.date,
    dayLabel,
    locationId: raw.location_id || inputData?.locationId || '',
    professorId: raw.professor_id || inputData?.professorId || '',
    location: inputData?.location,
    professor: inputData?.professor,
    description: raw.description || '',
    materialsNeeded: raw.materials_needed || '',
    status: raw.status || 'upcoming',
  };
}

function rawNotificationToItem(n: any): NotificationItem {
  return {
    id: n.id,
    type: n.type || 'info',
    badge: n.badge || '',
    title: n.title || '',
    time: n.created_at ? new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now',
    details: n.details || '',
    isImportant: n.is_important ?? false,
    isActive: n.is_active ?? true,
    createdAt: n.created_at,
  };
}

export class SupabaseDataService implements DataService {
  sessions = {
    getAll: async (): Promise<Session[]> => {
      const res = await api.fetchScheduleStream();
      if (res.error) throw new Error(res.error);
      return (res.data || []).map(rpcItemToSession);
    },

    create: async (data: Omit<Session, 'id'>): Promise<Session> => {
      const startObj = parseSessionStartDate(data.date, data.startTime, data.startDateObj);
      const endObj = parseSessionStartDate(data.date, data.endTime, undefined);

      const params = {
        title: data.title,
        type: data.type,
        start_time: startObj ? startObj.toISOString() : new Date().toISOString(),
        end_time: endObj ? endObj.toISOString() : new Date().toISOString(),
        location_id: data.locationId || null,
        professor_id: data.professorId || null,
        description: data.description || null,
        materials_needed: data.materialsNeeded || null,
        status: data.status || 'upcoming',
        group_ids: data.groups || [],
      };

      const res = await api.createSession(params);
      if (res.error) throw new Error(res.error);
      return rawSessionToSession(res.data, data);
    },

    update: async (id: string, data: Partial<Session>): Promise<Session> => {
      const startObj = parseSessionStartDate(data.date, data.startTime, data.startDateObj);
      const endObj = parseSessionStartDate(data.date, data.endTime, undefined);

      const params: any = {};
      if (data.title !== undefined) params.title = data.title;
      if (data.type !== undefined) params.type = data.type;
      if (startObj) params.start_time = startObj.toISOString();
      if (endObj) params.end_time = endObj.toISOString();
      if (data.locationId !== undefined) params.location_id = data.locationId || null;
      if (data.professorId !== undefined) params.professor_id = data.professorId || null;
      if (data.description !== undefined) params.description = data.description || null;
      if (data.materialsNeeded !== undefined) params.materials_needed = data.materialsNeeded || null;
      if (data.status !== undefined) params.status = data.status;
      if (data.groups !== undefined) params.group_ids = data.groups;

      const res = await api.updateSession(id, params);
      if (res.error) throw new Error(res.error);
      return rawSessionToSession(res.data, data);
    },

    delete: async (id: string): Promise<void> => {
      const res = await api.deleteSession(id);
      if (res.error) throw new Error(res.error);
    },
  };

  notifications = {
    getAll: async (): Promise<NotificationItem[]> => {
      const res = await api.fetchNotifications();
      if (res.error) throw new Error(res.error);
      return (res.data || []).map(rawNotificationToItem);
    },

    create: async (data: Omit<NotificationItem, 'id'>): Promise<NotificationItem> => {
      const res = await api.createNotification({
        type: data.type,
        badge: data.badge,
        title: data.title,
        details: data.details,
        is_important: data.isImportant,
        is_active: data.isActive,
      });
      if (res.error) throw new Error(res.error);
      return rawNotificationToItem(res.data);
    },

    update: async (id: string, data: Partial<NotificationItem>): Promise<NotificationItem> => {
      const res = await api.updateNotification(id, {
        type: data.type,
        badge: data.badge,
        title: data.title,
        details: data.details,
        is_important: data.isImportant,
        is_active: data.isActive,
      });
      if (res.error) throw new Error(res.error);
      return rawNotificationToItem(res.data);
    },

    delete: async (id: string): Promise<void> => {
      const res = await api.deleteNotification(id);
      if (res.error) throw new Error(res.error);
    },
  };

  groups = {
    getAll: async (): Promise<Group[]> => {
      const res = await api.fetchGroups();
      if (res.error) throw new Error(res.error);
      return (res.data || []).map((g: any) => ({
        id: g.id,
        name: g.name,
      }));
    },

    create: async (data: Omit<Group, 'id'> & { id?: string }): Promise<Group> => {
      const code = data.id && data.id.trim() ? data.id.trim() : data.name.toLowerCase().replace(/\s+/g, '-');
      const res = await api.createGroup({
        code,
        name: data.name,
      });
      if (res.error) throw new Error(res.error);
      return {
        id: res.data.id,
        name: res.data.name,
      };
    },

    update: async (id: string, data: Partial<Group>): Promise<Group> => {
      const res = await api.updateGroup(id, {
        name: data.name,
      });
      if (res.error) throw new Error(res.error);
      return {
        id: res.data.id,
        name: res.data.name,
      };
    },

    delete: async (id: string): Promise<void> => {
      const res = await api.deleteGroup(id);
      if (res.error) throw new Error(res.error);
    },
  };

  professors = {
    getAll: async (): Promise<Professor[]> => {
      const res = await api.fetchProfessors();
      if (res.error) throw new Error(res.error);
      return (res.data || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        department: p.department || 'Dental Medicine',
      }));
    },

    create: async (data: Omit<Professor, 'id'>): Promise<Professor> => {
      const res = await api.createProfessor({
        name: data.name,
        department: data.department || 'Dental Medicine',
      });
      if (res.error) throw new Error(res.error);
      return {
        id: res.data.id,
        name: res.data.name,
        department: res.data.department,
      };
    },

    update: async (id: string, data: Partial<Professor>): Promise<Professor> => {
      const res = await api.updateProfessor(id, {
        name: data.name,
        department: data.department,
      });
      if (res.error) throw new Error(res.error);
      return {
        id: res.data.id,
        name: res.data.name,
        department: res.data.department,
      };
    },

    delete: async (id: string): Promise<void> => {
      const res = await api.deleteProfessor(id);
      if (res.error) throw new Error(res.error);
    },
  };

  locations = {
    getAll: async (): Promise<LocationItem[]> => {
      const res = await api.fetchLocations();
      if (res.error) throw new Error(res.error);
      return (res.data || []).map((l: any) => ({
        id: l.id,
        name: l.name,
        building: l.building,
      }));
    },

    create: async (data: Omit<LocationItem, 'id'>): Promise<LocationItem> => {
      const res = await api.createLocation({
        name: data.name,
      });
      if (res.error) throw new Error(res.error);
      return {
        id: res.data.id,
        name: res.data.name,
        building: data.building,
      };
    },

    update: async (id: string, data: Partial<LocationItem>): Promise<LocationItem> => {
      const res = await api.updateLocation(id, {
        name: data.name,
      });
      if (res.error) throw new Error(res.error);
      return {
        id: res.data.id,
        name: res.data.name,
        building: data.building,
      };
    },

    delete: async (id: string): Promise<void> => {
      const res = await api.deleteLocation(id);
      if (res.error) throw new Error(res.error);
    },
  };
}

const simulateNetwork = <T>(data: T): Promise<T> => Promise.resolve(structuredClone(data));

const KEYS = {
  SESSIONS: 'denter_sessions_v1',
  NOTIFICATIONS: 'denter_notifications_v1',
  GROUPS: 'denter_groups_v1',
  PROFESSORS: 'denter_professors_v1',
  LOCATIONS: 'denter_locations_v1',
};

function dispatchDataChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('denter_data_changed'));
  }
}

function loadStorage<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    if (!item) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return structuredClone(fallback);
    }
    const parsed = JSON.parse(item);
    if (Array.isArray(parsed)) {
      if (key === KEYS.GROUPS) {
        return parsed.filter((g: any) => g.id !== 'group-promo') as T[];
      }
      return parsed;
    }
    return fallback;
  } catch (e) {
    console.error(`Failed to load ${key} from localStorage`, e);
    return fallback;
  }
}

function saveStorage<T>(key: string, data: T[]) {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      dispatchDataChange();
    } catch (e) {
      console.error(`Failed to save ${key} to localStorage`, e);
    }
  }
}

function reviveSessions(rawSessions: any[]): Session[] {
  return rawSessions.map((s) => ({
    ...s,
    startDateObj: parseSessionStartDate(s.date, s.startTime, s.startDateObj),
  }));
}

/**
 * LocalStorageDataService: Retained for offline demo purposes.
 * DEMO NOTE: Automatic mock dataset and LocalStorage fallbacks are unlinked in production mode.
 * To manually re-link LocalStorageDataService for offline demo testing without Supabase,
 * update useDataService.ts: const [service] = useState<DataService>(() => new LocalStorageDataService());
 */
export class LocalStorageDataService implements DataService {
  private getSessions(): Session[] {
    const raw = loadStorage<Session>(KEYS.SESSIONS, MOCK_SESSIONS);
    return reviveSessions(raw);
  }

  private saveSessions(sessions: Session[]) {
    saveStorage(KEYS.SESSIONS, sessions);
  }

  sessions = {
    getAll: async () => simulateNetwork(this.getSessions()),
    create: async (data: Omit<Session, 'id'>) => {
      const current = this.getSessions();
      const newSession = {
        ...data,
        id: crypto.randomUUID(),
        code: data.code || `DENT-${crypto.randomUUID().split('-')[0].toUpperCase()}`,
      } as Session;
      current.push(newSession);
      this.saveSessions(current);
      return simulateNetwork(newSession);
    },
    update: async (id: string, data: Partial<Session>) => {
      const current = this.getSessions();
      const index = current.findIndex((s) => s.id === id);
      if (index === -1) throw new Error('Session not found');
      current[index] = { ...current[index], ...data };
      this.saveSessions(current);
      return simulateNetwork(current[index]);
    },
    delete: async (id: string) => {
      const current = this.getSessions();
      const index = current.findIndex((s) => s.id === id);
      if (index === -1) throw new Error('Session not found');
      current.splice(index, 1);
      this.saveSessions(current);
      await simulateNetwork(null);
    },
  };

  private getNotifications(): NotificationItem[] {
    return loadStorage<NotificationItem>(KEYS.NOTIFICATIONS, MOCK_NOTIFICATIONS);
  }

  private saveNotifications(notifications: NotificationItem[]) {
    saveStorage(KEYS.NOTIFICATIONS, notifications);
  }

  notifications = {
    getAll: async () => simulateNetwork(this.getNotifications()),
    create: async (data: Omit<NotificationItem, 'id'>) => {
      const current = this.getNotifications();
      const newNotification = { ...data, id: crypto.randomUUID() } as NotificationItem;
      current.push(newNotification);
      this.saveNotifications(current);
      return simulateNetwork(newNotification);
    },
    update: async (id: string, data: Partial<NotificationItem>) => {
      const current = this.getNotifications();
      const index = current.findIndex((n) => n.id === id);
      if (index === -1) throw new Error('Notification not found');
      current[index] = { ...current[index], ...data };
      this.saveNotifications(current);
      return simulateNetwork(current[index]);
    },
    delete: async (id: string) => {
      const current = this.getNotifications();
      const index = current.findIndex((n) => n.id === id);
      if (index === -1) throw new Error('Notification not found');
      current.splice(index, 1);
      this.saveNotifications(current);
      await simulateNetwork(null);
    },
  };

  private getGroups(): Group[] {
    return loadStorage<Group>(KEYS.GROUPS, MOCK_GROUPS);
  }

  private saveGroups(groups: Group[]) {
    saveStorage(KEYS.GROUPS, groups);
  }

  groups = {
    getAll: async () => simulateNetwork(this.getGroups()),
    create: async (data: Omit<Group, 'id'> & { id?: string }) => {
      const current = this.getGroups();
      const id = data.id && data.id.trim() ? data.id.trim() : crypto.randomUUID();
      const newGroup = { ...data, id } as Group;
      current.push(newGroup);
      this.saveGroups(current);
      return simulateNetwork(newGroup);
    },
    update: async (id: string, data: Partial<Group>) => {
      const current = this.getGroups();
      const index = current.findIndex((g) => g.id === id);
      if (index === -1) throw new Error('Group not found');
      current[index] = { ...current[index], ...data };
      this.saveGroups(current);
      return simulateNetwork(current[index]);
    },
    delete: async (id: string) => {
      const current = this.getGroups();
      const index = current.findIndex((g) => g.id === id);
      if (index === -1) throw new Error('Group not found');
      current.splice(index, 1);
      this.saveGroups(current);
      await simulateNetwork(null);
    },
  };

  private getProfessors(): Professor[] {
    return loadStorage<Professor>(KEYS.PROFESSORS, MOCK_PROFESSORS);
  }

  private saveProfessors(professors: Professor[]) {
    saveStorage(KEYS.PROFESSORS, professors);
  }

  professors = {
    getAll: async () => simulateNetwork(this.getProfessors()),
    create: async (data: Omit<Professor, 'id'>) => {
      const current = this.getProfessors();
      const newProfessor = { ...data, id: crypto.randomUUID() } as Professor;
      current.push(newProfessor);
      this.saveProfessors(current);
      return simulateNetwork(newProfessor);
    },
    update: async (id: string, data: Partial<Professor>) => {
      const current = this.getProfessors();
      const index = current.findIndex((p) => p.id === id);
      if (index === -1) throw new Error('Professor not found');
      current[index] = { ...current[index], ...data };
      this.saveProfessors(current);
      return simulateNetwork(current[index]);
    },
    delete: async (id: string) => {
      const current = this.getProfessors();
      const index = current.findIndex((p) => p.id === id);
      if (index === -1) throw new Error('Professor not found');
      current.splice(index, 1);
      this.saveProfessors(current);
      await simulateNetwork(null);
    },
  };

  private getLocations(): LocationItem[] {
    return loadStorage<LocationItem>(KEYS.LOCATIONS, MOCK_LOCATIONS);
  }

  private saveLocations(locations: LocationItem[]) {
    saveStorage(KEYS.LOCATIONS, locations);
  }

  locations = {
    getAll: async () => simulateNetwork(this.getLocations()),
    create: async (data: Omit<LocationItem, 'id'>) => {
      const current = this.getLocations();
      const newLocation = { ...data, id: crypto.randomUUID() } as LocationItem;
      current.push(newLocation);
      this.saveLocations(current);
      return simulateNetwork(newLocation);
    },
    update: async (id: string, data: Partial<LocationItem>) => {
      const current = this.getLocations();
      const index = current.findIndex((l) => l.id === id);
      if (index === -1) throw new Error('Location not found');
      current[index] = { ...current[index], ...data };
      this.saveLocations(current);
      return simulateNetwork(current[index]);
    },
    delete: async (id: string) => {
      const current = this.getLocations();
      const index = current.findIndex((l) => l.id === id);
      if (index === -1) throw new Error('Location not found');
      current.splice(index, 1);
      this.saveLocations(current);
      await simulateNetwork(null);
    },
  };
}



