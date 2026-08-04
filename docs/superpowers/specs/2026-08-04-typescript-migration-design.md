# Design Spec: TypeScript Conversion for Denter

**Date:** 2026-08-04  
**Status:** Approved  
**Scope:** Full codebase conversion to strict TypeScript 7.x (`typescript@latest`)

---

## 1. Goal & Objectives
Transform the Denter web application from JavaScript (`.js`/`.jsx`) to strict, fully type-safe TypeScript 7.x (`.ts`/`.tsx`).

Key Objectives:
- Install `typescript@latest` (`^7.0.2`).
- Establish strict TypeScript compiler options (`tsconfig.json`).
- Create a centralized domain types layer (`src/types/schedule.ts`).
- Migrate all data files and UI components to `.ts`/`.tsx` with explicit interfaces and prop types.
- Add type-checking to the npm build/check scripts.

---

## 2. Tooling & Configuration

### Dependencies
Update [`package.json`](file:///root/denter/package.json) with:
- DevDependencies: `typescript@latest` (`^7.0.2`), `@types/react`, `@types/react-dom`, `@types/node`.

### TypeScript Config (`tsconfig.json`)
Create [`tsconfig.json`](file:///root/denter/tsconfig.json) in project root:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",

    /* Strict Type-Checking Options */
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,

    /* Additional Checks */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true
  },
  "include": ["src", "vite.config.ts"]
}
```

### Vite & Package Scripts
- Rename `vite.config.js` to `vite.config.ts`.
- Update `package.json` scripts:
  - `"type-check": "tsc --noEmit"`
  - `"build": "tsc --noEmit && vite build"`

---

## 3. Architecture & Domain Types

Create [`src/types/schedule.ts`](file:///root/denter/src/types/schedule.ts) containing:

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

## 4. Component & File Migration

| Current File | Target File | Notes / Key Types |
| --- | --- | --- |
| `vite.config.js` | `vite.config.ts` | Uses `defineConfig` from `vite` |
| `src/data/mockSchedule.js` | `src/data/mockSchedule.ts` | Types `MOCK_GROUPS: Group[]`, `MOCK_NOTIFICATIONS: NotificationItem[]`, `MOCK_SESSIONS: Session[]`, typed helper functions |
| `src/main.jsx` | `src/main.tsx` | Asserts non-null element: `document.getElementById('root')!` |
| `src/App.jsx` | `src/App.tsx` | Fully typed hooks state and event handlers |
| `src/components/Header.jsx` | `src/components/Header.tsx` | Interface `HeaderProps` |
| `src/components/NotificationBanner.jsx` | `src/components/NotificationBanner.tsx` | Interface `NotificationBannerProps` |
| `src/components/HeroSession.jsx` | `src/components/HeroSession.tsx` | Interface `HeroSessionProps` |
| `src/components/MixedCarousel.jsx` | `src/components/MixedCarousel.tsx` | Interface `MixedCarouselProps` |
| `src/components/GroupSelectorModal.jsx` | `src/components/GroupSelectorModal.tsx` | Interface `GroupSelectorModalProps` |
| `src/components/SessionDetailModal.jsx` | `src/components/SessionDetailModal.tsx` | Interface `SessionDetailModalProps` |
| `src/components/FullScheduleDrawer.jsx` | `src/components/FullScheduleDrawer.tsx` | Interface `FullScheduleDrawerProps` |
| `src/components/FloatingNav.jsx` | `src/components/FloatingNav.tsx` | Interface `FloatingNavProps` |

---

## 5. Verification Plan

1. **Type Checking:** Run `npm run type-check` (`tsc --noEmit`) to verify zero TypeScript compiler errors.
2. **Build Validation:** Run `npm run build` (`vite build`) to confirm successful Vite bundling.
