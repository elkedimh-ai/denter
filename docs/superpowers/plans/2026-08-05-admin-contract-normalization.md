# Admin Contract Normalization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Normalize data contracts (`Session.professorId`, `Session.locationId`), mock data, service layers, and admin forms to prepare the codebase for seamless SQL database integration.

**Architecture:** Refactor `src/types/schedule.ts` to replace raw string references with normalized foreign key IDs (`professorId`, `locationId`). Update `mockSchedule.ts`, `dataService.ts`, `useDataService.ts`, and all admin & student components (`SessionFormModal`, `SessionsSection`, `HeroSession`, `FullScheduleDrawer`, `SessionDetailModal`) to resolve IDs dynamically.

**Tech Stack:** TypeScript, React, Vite.

## Global Constraints

- Preserve all existing UI visuals, glassmorphism styling, and component interfaces.
- `npm run build` (`tsc --noEmit && vite build`) must pass with zero errors after every task.

---

### Task 1: Type Definitions and Mock Data Normalization

**Files:**
- Modify: `src/types/schedule.ts`
- Modify: `src/data/mockSchedule.ts`

**Interfaces:**
- Produces: Normalized `Session` interface with `professorId: string` and `locationId: string`

- [ ] **Step 1: Update `src/types/schedule.ts`**

Update `Session` interface to:
```typescript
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
  code: string;
  description: string;
  materialsNeeded?: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  isHero?: boolean;
  isCrucial?: boolean;
}
```

- [ ] **Step 2: Update `src/data/mockSchedule.ts`**

Assign explicit IDs to professors and locations:
```typescript
export const MOCK_PROFESSORS: Professor[] = [
  { id: 'prof-touati', name: 'Prof. R. Touati', department: 'Dental Medicine' },
  { id: 'prof-khelil', name: 'Dr. M. Khelil', department: 'Prosthodontics' },
  { id: 'prof-amrani', name: 'Dr. S. Amrani', department: 'Pediatric Dentistry' },
];
```
Update all `MOCK_SESSIONS` to use `professorId` and `locationId` corresponding to valid items in `MOCK_LOCATIONS` and `MOCK_PROFESSORS`.

- [ ] **Step 3: Verify TypeScript compilation**

Run: `npx tsc --noEmit`

---

### Task 2: Service Layer & Hook Refactoring

**Files:**
- Modify: `src/admin/services/dataService.ts`
- Modify: `src/admin/hooks/useDataService.ts`

**Interfaces:**
- Consumes: `Session` with `professorId` and `locationId`

- [ ] **Step 1: Update `dataService.ts`**

In `InMemoryDataService`, initialize `professorsData` with `MOCK_PROFESSORS`.

- [ ] **Step 2: Clean up `useDataService.ts`**

Remove string-scanning cascade effects in `updateProfessor` and `updateLocation` since relational integrity will rely on immutable IDs (`professorId`, `locationId`).

- [ ] **Step 3: Verify TypeScript compilation**

Run: `npx tsc --noEmit`

---

### Task 3: Form Modal & Time Validation (`SessionFormModal.tsx`)

**Files:**
- Modify: `src/admin/components/SessionFormModal.tsx`

- [ ] **Step 1: Update Form State and Selection Handling**

Bind the form state to `professorId` and `locationId`.
Add time comparison validation in `validate()`:
```typescript
if (formData.startTime && formData.endTime && formData.startTime >= formData.endTime) {
  newErrors.endTime = 'End time must be after start time';
}
```

- [ ] **Step 2: Verify Form and TypeScript compilation**

Run: `npm run build`

---

### Task 4: Admin Section Component Updates (`SessionsSection.tsx`)

**Files:**
- Modify: `src/admin/components/SessionsSection.tsx`

- [ ] **Step 1: Update Table Rendering & Filter Handlers**

Map `session.professorId` to `professors.find(p => p.id === session.professorId)?.name || 'TBD'` and `session.locationId` to `locations.find(l => l.id === session.locationId)?.name || 'TBD'`.
Update search filtering to match professor name and location name by resolving their IDs against `professors` and `locations`.

- [ ] **Step 2: Verify build**

Run: `npm run build`

---

### Task 5: Public View Components & Final E2E Build Verification

**Files:**
- Modify: `src/components/HeroSession.tsx`
- Modify: `src/components/FullScheduleDrawer.tsx`
- Modify: `src/components/MixedCarousel.tsx`
- Modify: `src/components/SessionDetailModal.tsx`

- [ ] **Step 1: Resolve Professor & Location Names in Student Schedule Components**

Ensure all public student-facing components resolve `professorId` and `locationId` using helper resolvers or lookup maps.

- [ ] **Step 2: Run Full Production Build**

Run: `npm run build`
Expected: Success with 0 errors.

- [ ] **Step 3: Commit Phase 1 Changes**

```bash
git add .
git commit -m "feat(admin): normalize session data contracts for database readiness (Phase 1)"
```
