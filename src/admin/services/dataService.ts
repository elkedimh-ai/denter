import { Session, NotificationItem, Group, Professor, LocationItem } from '../../types/schedule';
import { MOCK_SESSIONS, MOCK_NOTIFICATIONS, MOCK_GROUPS, MOCK_LOCATIONS } from '../../data/mockSchedule';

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

export class InMemoryDataService implements DataService {
  private sessionsData: Session[];
  private notificationsData: NotificationItem[];
  private groupsData: Group[];
  private professorsData: Professor[];
  private locationsData: LocationItem[];

  constructor() {
    this.sessionsData = structuredClone(MOCK_SESSIONS);
    this.notificationsData = structuredClone(MOCK_NOTIFICATIONS);
    this.groupsData = structuredClone(MOCK_GROUPS);
    this.locationsData = structuredClone(MOCK_LOCATIONS);
    
    // Extract unique professors from MOCK_SESSIONS to seed professors data
    const profNames = Array.from(new Set(this.sessionsData.map((s) => s.professor).filter((name): name is string => Boolean(name))));
    this.professorsData = profNames.map((name) => ({
      id: crypto.randomUUID(),
      name,
      department: 'Dental Medicine', // Default department
    }));
  }

  sessions = {
    getAll: async () => simulateNetwork(this.sessionsData),
    create: async (data: Omit<Session, 'id'>) => {
      const newSession = {
        ...data,
        id: crypto.randomUUID(),
        code: data.code || `DENT-${crypto.randomUUID().split('-')[0].toUpperCase()}`,
      } as Session;
      this.sessionsData.push(newSession);
      return simulateNetwork(newSession);
    },
    update: async (id: string, data: Partial<Session>) => {
      const index = this.sessionsData.findIndex((s) => s.id === id);
      if (index === -1) throw new Error('Session not found');
      this.sessionsData[index] = { ...this.sessionsData[index], ...data };
      return simulateNetwork(this.sessionsData[index]);
    },
    delete: async (id: string) => {
      const index = this.sessionsData.findIndex((s) => s.id === id);
      if (index === -1) throw new Error('Session not found');
      this.sessionsData.splice(index, 1);
      await simulateNetwork(null);
    },
  };

  notifications = {
    getAll: async () => simulateNetwork(this.notificationsData),
    create: async (data: Omit<NotificationItem, 'id'>) => {
      const newNotification = { ...data, id: crypto.randomUUID() } as NotificationItem;
      this.notificationsData.push(newNotification);
      return simulateNetwork(newNotification);
    },
    update: async (id: string, data: Partial<NotificationItem>) => {
      const index = this.notificationsData.findIndex((n) => n.id === id);
      if (index === -1) throw new Error('Notification not found');
      this.notificationsData[index] = { ...this.notificationsData[index], ...data };
      return simulateNetwork(this.notificationsData[index]);
    },
    delete: async (id: string) => {
      const index = this.notificationsData.findIndex((n) => n.id === id);
      if (index === -1) throw new Error('Notification not found');
      this.notificationsData.splice(index, 1);
      await simulateNetwork(null);
    },
  };

  groups = {
    getAll: async () => simulateNetwork(this.groupsData),
    create: async (data: Omit<Group, 'id'> & { id?: string }) => {
      const id = data.id && data.id.trim() ? data.id.trim() : crypto.randomUUID();
      const newGroup = { ...data, id } as Group;
      this.groupsData.push(newGroup);
      return simulateNetwork(newGroup);
    },
    update: async (id: string, data: Partial<Group>) => {
      const index = this.groupsData.findIndex((g) => g.id === id);
      if (index === -1) throw new Error('Group not found');
      this.groupsData[index] = { ...this.groupsData[index], ...data };
      return simulateNetwork(this.groupsData[index]);
    },
    delete: async (id: string) => {
      const index = this.groupsData.findIndex((g) => g.id === id);
      if (index === -1) throw new Error('Group not found');
      this.groupsData.splice(index, 1);
      await simulateNetwork(null);
    },
  };

  professors = {
    getAll: async () => simulateNetwork(this.professorsData),
    create: async (data: Omit<Professor, 'id'>) => {
      const newProfessor = { ...data, id: crypto.randomUUID() } as Professor;
      this.professorsData.push(newProfessor);
      return simulateNetwork(newProfessor);
    },
    update: async (id: string, data: Partial<Professor>) => {
      const index = this.professorsData.findIndex((p) => p.id === id);
      if (index === -1) throw new Error('Professor not found');
      this.professorsData[index] = { ...this.professorsData[index], ...data };
      return simulateNetwork(this.professorsData[index]);
    },
    delete: async (id: string) => {
      const index = this.professorsData.findIndex((p) => p.id === id);
      if (index === -1) throw new Error('Professor not found');
      this.professorsData.splice(index, 1);
      await simulateNetwork(null);
    },
  };

  locations = {
    getAll: async () => simulateNetwork(this.locationsData),
    create: async (data: Omit<LocationItem, 'id'>) => {
      const newLocation = { ...data, id: crypto.randomUUID() } as LocationItem;
      this.locationsData.push(newLocation);
      return simulateNetwork(newLocation);
    },
    update: async (id: string, data: Partial<LocationItem>) => {
      const index = this.locationsData.findIndex((l) => l.id === id);
      if (index === -1) throw new Error('Location not found');
      this.locationsData[index] = { ...this.locationsData[index], ...data };
      return simulateNetwork(this.locationsData[index]);
    },
    delete: async (id: string) => {
      const index = this.locationsData.findIndex((l) => l.id === id);
      if (index === -1) throw new Error('Location not found');
      this.locationsData.splice(index, 1);
      await simulateNetwork(null);
    },
  };
}
