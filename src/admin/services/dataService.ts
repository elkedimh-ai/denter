import { Session, NotificationItem, Group, Professor, LocationItem } from '../../types/schedule';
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

export class InMemoryDataService extends LocalStorageDataService {}

