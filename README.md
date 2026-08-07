# 🦷 Denter

> **Interactive, real-time schedule orchestrator and streaming dashboard for dental school promotion sessions, powered by an integrated full-featured Admin Management Suite, client-side caching layer, and Supabase backend.**

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-2.112-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Vitest](https://img.shields.io/badge/Vitest-4.1-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Oxlint](https://img.shields.io/badge/Oxlint-1.75-FF8B00?style=for-the-badge)](https://oxc.rs/)

---

## 📌 Overview

**Denter** provides dental school students with instant, zero-friction, public access to their daily and weekly schedules. Designed around the concept of a **"Streaming Wall"**, Denter dynamically organizes and prioritizes lectures (*Cours*), laboratory sessions (*TDs* and *TPs*), and exams based on the student's selected academic group.

Alongside the student streaming view, Denter includes an interactive **Month-View Schedule Calendar**, a persistent **Local Caching Layer**, and a secure **Admin Management Suite** backed by Supabase PostgreSQL, Deno Edge Functions, and Supabase Auth for promotion delegates and administrators to manage sessions, urgent announcements, academic groups, professor directories, campus locations, and delegate approvals with persistent real-time updates.

---

## ✨ Key Features

### 🎓 Student Streaming View & Calendar
- ⚡ **Zero-Friction Access:** No authentication or login required for students. View live schedules instantly.
- 📅 **Interactive Schedule Calendar (`ScheduleCalendar.tsx`):** Month-scoped calendar browser with month navigation date-wrap fixes and day-by-day session inspection.
- ⚡ **Client-Side Local Caching (`CacheManager`):** Instant load performance via in-memory and `localStorage` caching with TTL invalidation and timezone-aware keys.
- 🎯 **Dynamic Group Prioritization & Fallthrough:** Group-specific prioritization (**Group A, B, C, D, or All Groups**) while strictly preserving promotion-wide and all-group sessions.
- ⏱️ **Scoped Streaming Engine:** 1-week main tab streaming for quick loading alongside month-scoped calendar queries (`api.ts`).
- 🏷️ **Type-Specific Visual Coding:** Visual glows and badges for **Cours** (Amber), **TDs** (Teal), **TPs** (Violet), and **Exams** (Red).
- 📁 **Full Schedule Drawer & Filtering:** Expandable slide-over schedule browser with search, date filtering, and session type toggles.
- 🌗 **Light & Dark Theme:** Adaptive dark streaming wall and light mode styles with WCAG AAA compliant text contrast.
- 🔔 **Real-Time Announcements:** Synchronized alert banners (`useRealtimeNotifications.ts`) for room shifts and urgent updates.

### 🔐 Admin Management Suite (`#admin`)
- 🔑 **Strict Supabase Auth Barrier:** Authenticated via Supabase Auth (email/password with delegate approval verification) in `PinGate.tsx`. Hardcoded emergency PIN gates removed.
- 📅 **Sessions Management (`SessionsSection.tsx`):** Full CRUD orchestrator for schedule entries with modular form sub-components, UUID session code generation, and entity bindings.
- 🔍 **Searchable Combobox & Quick-Create:** Dynamic search combobox (`SearchableCombobox.tsx`) for inline quick-creation of missing professors or locations.
- 📣 **Notifications Center (`NotificationsSection.tsx`):** Manage promotion alerts with priority visual coding (`URGENT`, `WARNING`, `INFO`).
- 👥 **Groups, Professors & Locations Directories:** Full management of academic groups, faculty profiles, and campus classroom capacities.
- 👨‍💼 **Delegate Approval Lifecycle:** Super admin interface (`auth-admin` Edge Function) to review and approve delegate registrations.
- 💬 **Toast Feedback & Deletion Safety:** Instant feedback alerts (`ToastContainer.tsx`) and confirmation modals (`DeleteConfirmModal.tsx`).

### ⚡ Backend Infrastructure & Data Engine
- 🗄️ **Normalized Postgres Schema:** 7-table relational architecture (`user_profiles`, `groups`, `professors`, `locations`, `sessions`, `session_groups`, `notifications`) with RLS policies.
- ⚡ **Serverless Edge Functions:** Deno Edge Functions (`auth-admin`, `admin-sessions`, `admin-notifications`, `admin-entities`) enforcing server-side token validation.
- 🚀 **Optimized RPC Functions:** `get_schedule_stream` database RPC aggregating pre-joined schedule payloads with week and month time window filtering.
- 🧪 **Automated Test Suite:** Comprehensive unit and integration coverage using Vitest for cache, group filtering, database queries, and Edge Functions.

---

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | [React 19](https://react.dev/) |
| **Language** | [TypeScript 7](https://www.typescriptlang.org/) |
| **Build Tool** | [Vite 8](https://vitejs.dev/) |
| **Backend & DB** | [Supabase](https://supabase.com/) (PostgreSQL, Realtime, RLS) |
| **Edge Compute** | Supabase Edge Functions (Deno Runtime) |
| **Caching Layer** | Custom `CacheManager` (In-Memory + LocalStorage) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + Custom Glassmorphism |
| **Testing** | [Vitest 4](https://vitest.dev/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Linter** | [Oxlint](https://oxc.rs/) |

---

## 📂 Project Structure

```text
denter/
├── public/                 # Static assets & favicons
├── src/
│   ├── admin/              # Admin Dashboard Application
│   │   ├── components/     # Admin-specific modular UI components
│   │   ├── hooks/          # Data service & realtime sync hooks
│   │   │   ├── useAdminRealtimeSync.ts
│   │   │   └── useDataService.ts
│   │   ├── services/       # Data persistence services
│   │   └── AdminApp.tsx    # Admin section router
│   ├── assets/             # Images and visual assets
│   ├── components/         # Student view UI components
│   │   ├── FloatingNav.tsx           # Quick navigation pill menu
│   │   ├── FullScheduleDrawer.tsx    # Slide-over schedule viewer & filter
│   │   ├── GroupSelectorModal.tsx    # Academic group selector modal
│   │   ├── Header.tsx                # Header with live clock & group status
│   │   ├── HeroSession.tsx           # Featured live/upcoming session card
│   │   ├── MixedCarousel.tsx         # Horizontal upcoming session stream
│   │   ├── NotificationBanner.tsx    # Promotion alert banner
│   │   ├── ScheduleCalendar.tsx      # Interactive month schedule calendar
│   │   └── SessionDetailModal.tsx    # Detailed session inspector modal
│   ├── data/               # Mock datasets
│   ├── hooks/              # Shared hooks (useRealtimeNotifications.ts)
│   ├── lib/                # Supabase client initializer
│   ├── services/           # API and Caching layer
│   │   ├── api.ts          # Supabase RPC, edge functions & cached getters
│   │   └── cache.ts        # CacheManager module (memory + localStorage)
│   ├── tests/              # Vitest test suite
│   │   ├── cache.test.ts
│   │   ├── database.test.ts
│   │   ├── edge-functions.test.ts
│   │   ├── groupSelector.test.ts
│   │   └── useAdminRealtimeSync.test.ts
│   ├── types/              # TypeScript interfaces
│   ├── utils/              # Client router store
│   ├── App.tsx             # Main student view orchestrator
│   ├── index.css           # Design system tokens & glassmorphism theme
│   └── main.tsx            # Application entry point
├── supabase/               # Backend schema & Deno Edge Functions
│   ├── functions/          # Edge Functions (auth-admin, admin-sessions, etc.)
│   └── migrations/         # PostgreSQL schema & get_schedule_stream RPC
├── docs/                   # Specifications, implementation plans & docs
├── DESIGN.md               # Visual design tokens & styling specs
├── PRODUCT.md              # Functional requirements & product context
├── package.json            # Dependencies and scripts
└── vite.config.ts          # Vite build config
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) (v18+ recommended) and `npm` installed.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/denter.git
   cd denter
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

### Development

Start the Vite development server with Hot Module Replacement (HMR):

```bash
npm run dev
```

- **Student Streaming View:** Open `http://localhost:5173/`
- **Admin Dashboard:** Open `http://localhost:5173/#admin` or click the Admin access toggle. Sign in using approved delegate credentials.

---

## 📜 Available Scripts

In the project directory, you can run:

| Command | Description |
| :--- | :--- |
| `npm run dev` | Launches the local dev server using Vite. |
| `npm run build` | Runs TypeScript type checking (`tsc --noEmit`) and compiles for production into `dist/`. |
| `npm run test` | Runs the unit and integration test suite using Vitest. |
| `npm run type-check` | Validates TypeScript types across the codebase without emitting files. |
| `npm run lint` | Lints the codebase using Oxlint. |
| `npm run preview` | Serves the production build locally for verification. |

---

## 🧪 Manual Offline Demo Mode

Automatic mock dataset fallbacks are disabled by default for production security. To run a local offline demonstration without Supabase credentials:

1. **Re-link API Mock Methods (`src/services/api.ts`):**
   Uncomment `getMockScheduleStream` returns in `fetchScheduleStream`, `fetchNotifications`, `fetchGroups`, etc.
2. **Re-link LocalStorage Data Service (`src/admin/hooks/useDataService.ts`):**
   Instantiate `LocalStorageDataService` in `useDataService.ts`.
3. **Bypass Admin Auth in Local Dev (`src/admin/components/PinGate.tsx`):**
   Set `sessionStorage.setItem('denter_admin_auth', 'true')` inside `LoginForm.handleSubmit`.

---

## 🎨 Design System

Denter follows a tailored **"Streaming Wall"** design language:
- **Typography:** Display & labels in `JetBrains Mono`; headlines and body text in `Plus Jakarta Sans`.
- **Glassmorphism:** Multi-layered translucent panels (`backdrop-filter: blur(16px)`).
- **Color System:** Theme-adaptive color tokens detailed in [`DESIGN.md`](file:///root/denter/DESIGN.md).

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
