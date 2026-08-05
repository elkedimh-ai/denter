import { Session, SessionType, Professor, LocationItem } from '../../types/schedule';

export const DEFAULT_TYPE_LABELS: Record<SessionType, string> = {
  lecture: 'Cours / Amphi',
  td: 'TD (Travaux Dirigés)',
  tp: 'TP (Travaux Pratiques)',
  exam: 'Contrôle / Partiel',
};

export const getTodayIso = () => new Date().toISOString().split('T')[0];

export const getIsoOffset = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

export function getAutoDayLabel(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  if (!year || !month || !day) return dateStr;

  const selectedDate = new Date(year, month - 1, day);
  const now = new Date();

  const selectedZero = new Date(year, month - 1, day);
  const todayZero = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffTime = selectedZero.getTime() - todayZero.getTime();
  const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';

  const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'short' });
  const monthName = selectedDate.toLocaleDateString('en-US', { month: 'short' });
  return `${dayName} (${monthName} ${day})`;
}

export function parseSessionStartDate(dateStr?: string, timeStr?: string, existingStartDateObj?: any): Date | undefined {
  if (existingStartDateObj) {
    const d = new Date(existingStartDateObj);
    if (!isNaN(d.getTime())) return d;
  }
  if (!dateStr) return undefined;

  const dateParts = dateStr.split('-').map(Number);
  if (dateParts.length !== 3) return undefined;
  const [year, month, day] = dateParts;

  let hours = 0;
  let mins = 0;
  if (timeStr) {
    const timeParts = timeStr.split(':').map(Number);
    if (timeParts.length >= 2) {
      hours = timeParts[0] || 0;
      mins = timeParts[1] || 0;
    }
  }

  const d = new Date(year, month - 1, day, hours, mins, 0);
  return isNaN(d.getTime()) ? undefined : d;
}

export function generateSessionCode(prefix = 'DENT'): string {
  const uuid = crypto.randomUUID();
  const shortSegment = uuid.split('-')[0].toUpperCase();
  return `${prefix}-${shortSegment}`;
}

export function getInitialFormData(
  editingSession: Session | null | undefined,
  professors: Professor[],
  locations: LocationItem[]
): Omit<Session, 'id'> {
  if (editingSession) {
    const { id: _id, ...rest } = editingSession;
    const initialDate = rest.date || (rest.startDateObj ? new Date(rest.startDateObj).toISOString().split('T')[0] : getTodayIso());
    return {
      ...rest,
      date: initialDate,
      dayLabel: getAutoDayLabel(initialDate),
      professorId: rest.professorId || professors.find((p) => p.name === rest.professor)?.id || '',
      locationId: rest.locationId || locations.find((l) => l.name === rest.location)?.id || '',
      professor: rest.professor || professors.find((p) => p.id === rest.professorId)?.name || '',
      location: rest.location || locations.find((l) => l.id === rest.locationId)?.name || '',
    };
  }
  const initialDate = getTodayIso();
  const defaultProf = professors[0];
  const defaultLoc = locations[0];
  return {
    title: '',
    type: 'lecture',
    typeLabel: DEFAULT_TYPE_LABELS.lecture,
    groups: [],
    startTime: '',
    endTime: '',
    date: initialDate,
    dayLabel: getAutoDayLabel(initialDate),
    locationId: defaultLoc?.id || '',
    professorId: defaultProf?.id || '',
    location: defaultLoc?.name || '',
    professor: defaultProf?.name || '',
    code: generateSessionCode(),
    description: '',
    materialsNeeded: '',
    status: 'upcoming',
    isHero: false,
    isCrucial: false,
  };
}
