# Phase 1: Admin Dashboard & Schedule Contract Normalization Design

## Overview
This spec defines the normalization of data contracts, domain interfaces, mock data, and forms for the Denter schedule and admin dashboard. The goal is to replace raw string references and view-layer persisted labels with normalized foreign key IDs (`professorId`, `locationId`) and standardized dates, matching relational database standards prior to backend database integration.

---

## 1. Type Definitions (`src/types/schedule.ts`)

### `Session` Interface Changes
- Replace `professor: string` with `professorId: string`
- Replace `location: string` with `locationId: string`
- Keep `date` (`YYYY-MM-DD`), `startTime` (`HH:mm`), and `endTime` (`HH:mm`)
- Deprecate/remove stored `dayLabel` and `typeLabel` from core entity (compute dynamically via helper functions)

```typescript
export interface Session {
  id: string;
  title: string;
  type: SessionType;
  groups: string[];
  startTime: string; // "08:30"
  endTime: string;   // "10:30"
  date: string;      // "2026-08-05"
  locationId: string;
  professorId: string;
  code: string;
  description: string;
  materialsNeeded?: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  isHero?: boolean;
  isCrucial?: boolean;
}
```

---

## 2. Mock Data Normalization (`src/data/mockSchedule.ts`)

- Assign explicit IDs to `MOCK_PROFESSORS` (e.g. `prof-touati`, `prof-amrani`, `prof-khelil`).
- Update `MOCK_SESSIONS` to reference `professorId` and `locationId`.
- Add helper resolvers `getProfessorName(profId)` and `getLocationName(locId)` for backwards compatibility during render.

---

## 3. Service Layer Refactoring (`src/admin/services/dataService.ts` & `src/admin/hooks/useDataService.ts`)

- Remove string-matching cascade updates on professor or location name change in `useDataService.ts`.
- Update CRUD actions (`createSession`, `updateSession`, `deleteSession`) to work strictly with IDs.

---

## 4. UI & Form Validation (`src/admin/components/SessionFormModal.tsx`)

- Bind professor and location comboboxes to `professorId` and `locationId`.
- Add time validation: Ensure `startTime < endTime`. Return explicit form errors if `startTime >= endTime`.

---

## 5. View Layer Resolvers

- In `SessionsSection.tsx`, `HeroSession.tsx`, `FullScheduleDrawer.tsx`, and `SessionDetailModal.tsx`, look up professor name and location name using `professors.find(p => p.id === session.professorId)?.name || 'TBD'` and `locations.find(l => l.id === session.locationId)?.name || 'TBD'`.
