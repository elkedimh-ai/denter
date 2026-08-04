# TypeScript Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the Denter web application codebase from JavaScript to strict, fully type-checked TypeScript 7.x (`typescript@latest`).

**Architecture:** Install `typescript@latest`, create a central type definition file `src/types/schedule.ts` covering all domain entities, configure strict compiler options in `tsconfig.json`, migrate Vite config and all source components from `.jsx`/`.js` to `.tsx`/`.ts`, and set up type checking scripts in `package.json`.

**Tech Stack:** React 19, Vite 8, Tailwind CSS v4, TypeScript 7 (`^7.0.2`), Lucide React.

## Global Constraints
- Target TypeScript version: `typescript@latest` (`^7.0.2`).
- Compiler strictness: `strict: true`, `noImplicitAny: true`, `strictNullChecks: true`, `noUnusedLocals: true`, `noUnusedParameters: true`.
- Zero compiler errors when running `npm run type-check`.

---

### Task 1: Environment & TypeScript Configuration Setup

**Files:**
- Modify: `package.json`
- Create: `tsconfig.json`
- Rename & Modify: `vite.config.js` -> `vite.config.ts`

**Interfaces:**
- Consumes: Existing npm configuration
- Produces: TypeScript compiler configuration and build scripts

- [ ] **Step 1: Install TypeScript 7 and React types**

Run:
```bash
npm install --save-dev typescript@latest @types/react@^19 @types/react-dom@^19 @types/node
```

- [ ] **Step 2: Create `tsconfig.json`**

Write `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",

    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,

    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src", "vite.config.ts"]
}
```

- [ ] **Step 3: Rename `vite.config.js` to `vite.config.ts`**

Update `vite.config.ts`:
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

- [ ] **Step 4: Update `package.json` scripts**

Update `package.json` to add `"type-check": "tsc --noEmit"` and update `"build": "tsc --noEmit && vite build"`.

---

### Task 2: Domain Types Architecture Setup

**Files:**
- Create: `src/types/schedule.ts`

**Interfaces:**
- Consumes: Application data requirements
- Produces: `Group`, `NotificationItem`, `NotificationType`, `SessionType`, `Session`, `Theme`, `NavTab`

- [ ] **Step 1: Create `src/types/schedule.ts`**

Write `src/types/schedule.ts`:
```ts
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
}

export type SessionType = 'tp' | 'td' | 'lecture' | 'exam';

export interface Session {
  id: string;
  title: string;
  type: SessionType;
  typeLabel: string;
  groups: string[];
  startTime: string;
  endTime: string;
  startDateObj?: Date;
  dayLabel: string;
  location: string;
  professor: string;
  code: string;
  description: string;
  materialsNeeded?: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  isHero?: boolean;
  isCrucial?: boolean;
}

export type Theme = 'dark' | 'light';
export type NavTab = 'overview' | 'schedule' | 'groups';
```

---

### Task 3: Migrate Mock Schedule Data & Utilities

**Files:**
- Rename & Modify: `src/data/mockSchedule.js` -> `src/data/mockSchedule.ts`

**Interfaces:**
- Consumes: `Group`, `NotificationItem`, `Session` from `src/types/schedule.ts`
- Produces: Typed `MOCK_GROUPS`, `MOCK_NOTIFICATIONS`, `MOCK_SESSIONS`, `getGroupBadgeLabel`, `sortSessionsByGroupPriority`

- [ ] **Step 1: Rename `src/data/mockSchedule.js` to `src/data/mockSchedule.ts` and add explicit types**

Update function parameters and exported arrays with `Group[]`, `NotificationItem[]`, `Session[]`.

- [ ] **Step 2: Verify `mockSchedule.ts` compilation**

Run: `npx tsc --noEmit`

---

### Task 4: Migrate Base UI Components

**Files:**
- Rename & Modify: `src/components/Header.jsx` -> `src/components/Header.tsx`
- Rename & Modify: `src/components/NotificationBanner.jsx` -> `src/components/NotificationBanner.tsx`
- Rename & Modify: `src/components/FloatingNav.jsx` -> `src/components/FloatingNav.tsx`

**Interfaces:**
- Consumes: Domain types from `src/types/schedule.ts`
- Produces: Strongly typed header, banner, and navigation components

- [ ] **Step 1: Convert `Header.jsx` to `Header.tsx`**

Define `HeaderProps`:
```ts
interface HeaderProps {
  activeGroup: Group;
  onOpenGroupSelector: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  notificationCount: number;
  showNotifications: boolean;
  onToggleNotifications: () => void;
}
```

- [ ] **Step 2: Convert `NotificationBanner.jsx` to `NotificationBanner.tsx`**

Define `NotificationBannerProps`:
```ts
interface NotificationBannerProps {
  notifications: NotificationItem[];
  onDismiss: (id: string) => void;
}
```

- [ ] **Step 3: Convert `FloatingNav.jsx` to `FloatingNav.tsx`**

Define `FloatingNavProps`:
```ts
interface FloatingNavProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  onOpenGroupSelector: () => void;
  onOpenSchedule: () => void;
}
```

---

### Task 5: Migrate Session & Schedule Components

**Files:**
- Rename & Modify: `src/components/HeroSession.jsx` -> `src/components/HeroSession.tsx`
- Rename & Modify: `src/components/MixedCarousel.jsx` -> `src/components/MixedCarousel.tsx`
- Rename & Modify: `src/components/GroupSelectorModal.jsx` -> `src/components/GroupSelectorModal.tsx`
- Rename & Modify: `src/components/SessionDetailModal.jsx` -> `src/components/SessionDetailModal.tsx`
- Rename & Modify: `src/components/FullScheduleDrawer.jsx` -> `src/components/FullScheduleDrawer.tsx`

**Interfaces:**
- Consumes: Domain types from `src/types/schedule.ts`
- Produces: Strongly typed session cards, carousel, modals, and schedule drawer

- [ ] **Step 1: Convert `HeroSession.jsx` to `HeroSession.tsx`**
- [ ] **Step 2: Convert `MixedCarousel.jsx` to `MixedCarousel.tsx`**
- [ ] **Step 3: Convert `GroupSelectorModal.jsx` to `GroupSelectorModal.tsx`**
- [ ] **Step 4: Convert `SessionDetailModal.jsx` to `SessionDetailModal.tsx`**
- [ ] **Step 5: Convert `FullScheduleDrawer.jsx` to `FullScheduleDrawer.tsx`**

---

### Task 6: Migrate Main Entry Point & App Shell

**Files:**
- Rename & Modify: `src/main.jsx` -> `src/main.tsx`
- Rename & Modify: `src/App.jsx` -> `src/App.tsx`
- Modify: `index.html` (update script tag src from `/src/main.jsx` to `/src/main.tsx`)

**Interfaces:**
- Consumes: All typed components and domain types
- Produces: Fully type-checked root application

- [ ] **Step 1: Update `index.html` root script src to `/src/main.tsx`**
- [ ] **Step 2: Convert `src/main.jsx` to `src/main.tsx` (with non-null element assertion)**
- [ ] **Step 3: Convert `src/App.jsx` to `src/App.tsx` (typing state, hooks, and handler callbacks)**

---

### Task 7: Full Verification & Build Test

- [ ] **Step 1: Run TypeScript Type Checker**

Run: `npm run type-check`
Expected: 0 errors

- [ ] **Step 2: Run Production Build**

Run: `npm run build`
Expected: Successful build with zero errors
