// Mock Dental School Schedule Data for Denter
import { Group, LocationItem, NotificationItem, Professor, Session } from '../types/schedule';

export const MOCK_GROUPS: Group[] = [
  { id: 'group-a', name: 'Group A' },
  { id: 'group-b', name: 'Group B' },
  { id: 'group-c', name: 'Group C' },
  { id: 'group-d', name: 'Group D' },
  { id: 'group-promo', name: 'All Groups' },
];

export const MOCK_LOCATIONS: LocationItem[] = [
  { id: 'loc-1', name: 'Amphi A', building: 'Main Building' },
  { id: 'loc-2', name: 'Amphi B', building: 'Main Building' },
  { id: 'loc-3', name: 'Labo Prothèse 1', building: 'Clinical Pavilion' },
  { id: 'loc-4', name: 'Labo Prothèse 2', building: 'Clinical Pavilion' },
  { id: 'loc-5', name: 'Salle TD 3', building: 'Annex B' },
  { id: 'loc-6', name: 'Salle TD 4B', building: 'Annex B' },
  { id: 'loc-7', name: 'Labo Histologie', building: 'Science Wing' },
  { id: 'loc-8', name: 'Lab Room TP 3 (Phantom Lab)', building: 'Clinical Pavilion' },
  { id: 'loc-9', name: 'Clinic Bay 1', building: 'Clinical Pavilion' },
  { id: 'loc-10', name: 'Pediatric Clinic Bay 2', building: 'Clinical Pavilion' },
  { id: 'loc-11', name: 'Grand Amphi Central', building: 'Main Building' },
];

export const MOCK_PROFESSORS: Professor[] = [
  { id: 'prof-touati', name: 'Prof. R. Touati', department: 'Dental Medicine' },
  { id: 'prof-khelil', name: 'Dr. M. Khelil', department: 'Prosthodontics' },
  { id: 'prof-amrani', name: 'Dr. S. Amrani', department: 'Pediatric Dentistry' },
  { id: 'prof-benali', name: 'Prof. A. Benali', department: 'Oral Pathology' },
  { id: 'prof-mansouri', name: 'Mme. Dr. Mansouri', department: 'Endodontics' },
  { id: 'prof-brahimi', name: 'Dr. Z. Brahimi', department: 'Periodontology' },
  { id: 'prof-board', name: 'Departmental Board', department: 'General Dentistry' },
];

const nowTime = Date.now();

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'alert',
    badge: 'ROOM CHANGE',
    title: 'TD Pathologie Dentaire moved to Salle TD 4B',
    time: '10 mins ago',
    details: 'The 16:00 TD session for Group B has been relocated to Salle 4B due to maintenance.',
    isImportant: true,
    createdAt: new Date(nowTime - 10 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-2',
    type: 'warning',
    badge: 'TP CANCELLED',
    title: 'TP Prothèse Fixée (Group C) cancelled tomorrow',
    time: '1 hour ago',
    details: 'Dr. Khelil has rescheduled the session to Friday 09:00 AM.',
    isImportant: false,
    createdAt: new Date(nowTime - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-3',
    type: 'info',
    badge: 'EXAM ANNOUNCEMENT',
    title: 'Anatomy Midterm schedule published',
    time: '3 hours ago',
    details: 'Grand Amphi - Seating arrangements available on the administrative board.',
    isImportant: false,
    createdAt: new Date(nowTime - 3 * 3600 * 1000).toISOString(),
  }
];

export function getRelativeTimeString(createdAt?: string, fallbackTime?: string): string {
  if (!createdAt) return fallbackTime || 'Just now';

  const created = new Date(createdAt).getTime();
  if (isNaN(created)) return fallbackTime || 'Just now';

  const diffMs = Math.max(0, Date.now() - created);
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 45) return 'Just now';
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

  return new Date(createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function getGroupBadgeLabel(groups?: string[], totalGroupsCount = 4): string {
  if (!groups || groups.length === 0) return 'All Groups';
  if (groups.includes('group-promo') || groups.includes('all-groups') || groups.length >= totalGroupsCount) return 'All Groups';
  
  const groupNames: string[] = [];
  for (const g of groups) {
    if (g !== 'group-promo' && g !== 'all-groups') {
      groupNames.push(g.replace('group-', '').toUpperCase());
    }
  }
    
  if (groupNames.length >= totalGroupsCount) return 'All Groups';
  if (groupNames.length === 1) return `Group ${groupNames[0]}`;
  return `Groups ${groupNames.join(', ')}`;
}

// Helper to safely resolve professor name by professorId or fallback string
export function getProfessorName(session: Session, professors?: Professor[]): string {
  if (session.professorId) {
    const list = professors && professors.length > 0 ? professors : MOCK_PROFESSORS;
    const prof = list.find((p) => p.id === session.professorId);
    if (prof) return prof.name;
  }
  return session.professor || 'TBD';
}

// Helper to safely resolve location name by locationId or fallback string
export function getLocationName(session: Session, locations?: LocationItem[]): string {
  if (session.locationId) {
    const list = locations && locations.length > 0 ? locations : MOCK_LOCATIONS;
    const loc = list.find((l) => l.id === session.locationId);
    if (loc) return loc.name;
  }
  return session.location || 'TBD';
}


// Priority sorter: dedicated target group sessions first -> all-group sessions second -> other groups third
export function sortSessionsByGroupPriority(sessions: Session[], activeGroupId?: string, totalGroupsCount = 4): Session[] {
  return [...sessions].sort((a, b) => {
    const isPromoA = !a.groups || a.groups.length === 0 || a.groups.includes('group-promo') || a.groups.includes('all-groups') || a.groups.length >= totalGroupsCount;
    const isPromoB = !b.groups || b.groups.length === 0 || b.groups.includes('group-promo') || b.groups.includes('all-groups') || b.groups.length >= totalGroupsCount;

    const isTargetA = activeGroupId && activeGroupId !== 'all-groups' && activeGroupId !== 'group-promo' && a.groups && a.groups.includes(activeGroupId);
    const isTargetB = activeGroupId && activeGroupId !== 'all-groups' && activeGroupId !== 'group-promo' && b.groups && b.groups.includes(activeGroupId);

    // Rank 1: Dedicated group session (not all-promo)
    const rankA = isTargetA && !isPromoA ? 1 : isPromoA ? 2 : 3;
    const rankB = isTargetB && !isPromoB ? 1 : isPromoB ? 2 : 3;

    if (rankA !== rankB) return rankA - rankB;

    // Secondary sort: start time
    const timeA = a.startDateObj ? new Date(a.startDateObj).getTime() : 0;
    const timeB = b.startDateObj ? new Date(b.startDateObj).getTime() : 0;
    if (timeA && timeB) {
      return timeA - timeB;
    }
    return 0;
  });
}

// Dynamic dynamic relative timestamps for dynamic countdowns
const now = new Date();

const formatTimeStr = (date: Date): string => {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
};

const session1Start = new Date(now.getTime() + 35 * 60 * 1000); // 35 mins from now
const session1End = new Date(now.getTime() + 120 * 60 * 1000);

const session2Start = new Date(now.getTime() + 160 * 60 * 1000); // 2.5 hours from now
const session2End = new Date(now.getTime() + 250 * 60 * 1000);

const session3Start = new Date(now.getTime() + (24 + 1) * 3600 * 1000); // Tomorrow
const session4Start = new Date(now.getTime() + (48 + 4) * 3600 * 1000); // In 2 days
const examStart = new Date(now.getTime() + (72 + 8) * 3600 * 1000); // In 3 days

export const MOCK_SESSIONS: Session[] = [
  {
    id: 'sess-2',
    title: 'Fixed Prosthodontics Lab',
    type: 'tp',
    typeLabel: 'TP (Travaux Pratiques)',
    groups: ['group-b'],
    startTime: formatTimeStr(session1Start),
    endTime: formatTimeStr(session1End),
    startDateObj: session1Start,
    dayLabel: 'Today',
    locationId: 'loc-8',
    professorId: 'prof-khelil',
    location: 'Lab Room TP 3 (Phantom Lab)',
    professor: 'Dr. M. Khelil',
    code: 'PROTH-204',
    description: 'Crown preparation on maxillary central incisor typhodont teeth.',
    materialsNeeded: 'Typhodont model, High-speed handpiece, Diamond burs.',
    status: 'upcoming',
    isHero: true,
  },
  {
    id: 'sess-[1]',
    title: 'Oral Pathology & Diagnostics',
    type: 'lecture',
    typeLabel: 'Cours / Amphi',
    groups: ['group-a', 'group-b', 'group-c', 'group-d'],
    startTime: formatTimeStr(session2Start),
    endTime: formatTimeStr(session2End),
    startDateObj: session2Start,
    dayLabel: 'Today',
    locationId: 'loc-1',
    professorId: 'prof-benali',
    location: 'Amphi A (Main Hall)',
    professor: 'Prof. A. Benali',
    code: 'DENT-201',
    description: 'Histopathological analysis of periodontal lesions and radiographic diagnosis.',
    materialsNeeded: 'Bring Clinical Pathology Notebook & Atlas Vol 2.',
    status: 'upcoming',
  },
  {
    id: 'sess-3',
    title: 'Operative Dentistry & Endodontics',
    type: 'td',
    typeLabel: 'TD (Travaux Dirigés)',
    groups: ['group-b', 'group-a'],
    startTime: '16:00',
    endTime: '17:30',
    startDateObj: session2Start,
    dayLabel: 'Today',
    locationId: 'loc-6',
    professorId: 'prof-mansouri',
    location: 'Salle TD 4B',
    professor: 'Mme. Dr. Mansouri',
    code: 'ENDO-202',
    description: 'Case study discussion on root canal morphology and rotary instrumentation.',
    materialsNeeded: 'Calculated working length case studies.',
    status: 'upcoming',
  },
  {
    id: 'sess-3b',
    title: 'Periodontology Clinical Workshop',
    type: 'tp',
    typeLabel: 'TP (Travaux Pratiques)',
    groups: ['group-a', 'group-c'],
    startTime: '14:00',
    endTime: '16:00',
    startDateObj: session2Start,
    dayLabel: 'Today',
    locationId: 'loc-9',
    professorId: 'prof-brahimi',
    location: 'Clinic Bay 1',
    professor: 'Dr. Z. Brahimi',
    code: 'PERIO-203',
    description: 'Scaling and root planing simulation on manikins.',
    materialsNeeded: 'Periodontal probe & Gracey curettes.',
    status: 'upcoming',
  },
  {
    id: 'sess-4',
    title: 'Dental Anatomy & Embryology',
    type: 'lecture',
    typeLabel: 'Cours / Amphi',
    groups: ['group-a', 'group-b', 'group-c', 'group-d'],
    startTime: '08:30',
    endTime: '10:30',
    startDateObj: session3Start,
    dayLabel: 'Tomorrow',
    locationId: 'loc-2',
    professorId: 'prof-touati',
    location: 'Amphi B',
    professor: 'Prof. R. Touati',
    code: 'ANAT-102',
    description: 'Occlusal morphology of primary vs permanent dentition.',
    materialsNeeded: 'Lecture slides printed.',
    status: 'upcoming',
  },
  {
    id: 'sess-5',
    title: 'Pediatric Dentistry & Prevention',
    type: 'tp',
    typeLabel: 'TP (Travaux Pratiques)',
    groups: ['group-b', 'group-c'],
    startTime: '10:45',
    endTime: '12:45',
    startDateObj: session4Start,
    dayLabel: 'Thursday',
    locationId: 'loc-10',
    professorId: 'prof-amrani',
    location: 'Pediatric Clinic Bay 2',
    professor: 'Dr. S. Amrani',
    code: 'PEDO-301',
    description: 'Fissure sealant application and fluoride varnish protocol simulation.',
    materialsNeeded: 'Clean clinical gown and protective eyewear required.',
    status: 'upcoming',
  },
  {
    id: 'sess-6',
    title: 'Head & Neck Anatomy Final Exam',
    type: 'exam',
    typeLabel: 'Contrôle / Partiel',
    groups: ['group-a', 'group-b', 'group-c', 'group-d'],
    startTime: '09:00',
    endTime: '11:00',
    startDateObj: examStart,
    dayLabel: 'Friday (Aug 7)',
    locationId: 'loc-11',
    professorId: 'prof-board',
    location: 'Grand Amphi Central',
    professor: 'Departmental Board',
    code: 'EXAM-ANAT',
    description: 'Comprehensive written evaluation covering osteology, cranial nerves, and fascia spaces.',
    materialsNeeded: 'Student ID card & National Dental School Registration required.',
    status: 'upcoming',
    isCrucial: true,
  },
];
