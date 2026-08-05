export interface Group {
  id: string;
  name: string;
  year: string;
}

export type NotificationType = 'alert' | 'warning' | 'info';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  badge: string;
  title: string;
  time: string;
  details: string;
  isImportant: boolean;
  isActive?: boolean;
  createdAt?: string;
}

export type SessionType = 'tp' | 'td' | 'lecture' | 'exam';

export interface Session {
  id: string;
  title: string;
  type: SessionType;
  typeLabel?: string;
  groups: string[];
  startTime: string;
  endTime: string;
  startDateObj?: Date;
  date?: string;
  dayLabel?: string;
  locationId: string;
  professorId: string;
  location?: string;
  professor?: string;
  code: string;
  description: string;
  materialsNeeded?: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  isHero?: boolean;
  isCrucial?: boolean;
}

export type Theme = 'dark' | 'light';
export type NavTab = 'overview' | 'schedule' | 'groups';
export type AdminSection = 'sessions' | 'notifications' | 'groups' | 'professors' | 'locations';

export interface Professor {
  id: string;
  name: string;
  department: string;
  email?: string;
  phone?: string;
}

export interface LocationItem {
  id: string;
  name: string;
  building?: string;
}
