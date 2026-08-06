# 🦷 Denter

> **Interactive, real-time schedule orchestrator and streaming dashboard for dental school promotion sessions, powered by an integrated full-featured Admin Management Suite and Supabase backend.**

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-2.112-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Oxlint](https://img.shields.io/badge/Oxlint-1.75-FF8B00?style=for-the-badge)](https://oxc.rs/)

---

## 📌 Overview

**Denter** provides dental school students with instant, zero-friction, public access to their daily and weekly schedules. Designed around the concept of a **"Streaming Wall"**, Denter dynamically organizes and prioritizes lectures (*Cours*), laboratory sessions (*TDs* and *TPs*), and exams based on the student's selected academic group.

Alongside the student streaming view, Denter includes a secure **Admin Management Suite** backed by Supabase PostgreSQL, Deno Edge Functions, and Supabase Auth for promotion delegates and administrators to manage sessions, urgent announcements, academic groups, professor directories, campus locations, and delegate approvals with persistent real-time updates.

---

## ✨ Key Features

### 🎓 Student Streaming View
- ⚡ **Zero-Friction Access:** No authentication or setup required for students. View live schedules instantly.
- 🎯 **Dynamic Group Prioritization:** Instant sorting and filtering customized for Academic Groups (**Group A, B, C, D, or All Groups**).
- 🏷️ **Type-Specific Visual Coding:** Distinct visual glows, border accents, and high-contrast badges for each session type:
  - 🟡 **Cours (Lectures):** Amber (`#f59e0b`)
  - 🟢 **TDs (Directed Labs):** Teal (`#14b8a6`)
  - 🟣 **TPs (Practical Labs):** Violet (`#8b5cf6`)
  - 🔴 **Exams:** Red (`#ef4444`)
- ⏱️ **Real-Time Streaming Dashboard:** Live status indicators (`LIVE NOW`, `UPCOMING`, `TODAY`, `LATER`) with live countdown timers in `JetBrains Mono`.
- 📁 **Full Schedule Drawer & Filtering:** Expandable schedule browser with search, date range filtering, and session type toggles.
- 🌗 **Light & Dark Theme Support:** Seamless dark streaming wall & light mode styles with WCAG AAA compliant text contrast.
- 🔔 **Interactive & Realtime Announcements:** Real-time synchronized alert banners (`useRealtimeNotifications.ts`) for room shifts, exam notices, and urgent updates.

### 🔐 Admin Management Suite (`#admin`)
- 🔑 **Strict Supabase Auth Security Gate:** Authenticated via Supabase Auth (email/password with delegate approval verification) in `PinGate.tsx`. Hardcoded emergency PIN gates have been removed for production security.
- 📅 **Sessions Management (`SessionsSection.tsx`):** Full CRUD orchestrator for schedule entries, featuring modular form sub-components (`SessionHeaderTitleFields`, `SessionLocationProfFields`, `SessionTypeTimeFields`, `SessionExtraFields`), collision-free UUID session code generation, and normalized entity bindings (`professorId`, `locationId`).
- 🔍 **Searchable Combobox & Quick-Create:** Dynamic search combobox (`SearchableCombobox.tsx`) allowing inline quick-creation of missing professors or locations directly inside session workflows.
- 📣 **Notifications Center (`NotificationsSection.tsx`):** Full management of promotion alerts with priority visual coding (`URGENT`, `WARNING`, `INFO`), active state toggling, and target group targeting.
- 👥 **Groups Directory (`GroupsSection.tsx`):** Manage academic groups, student capacities, and monitor live linked session counts.
- 👨‍🏫 **Professors Directory (`ProfessorsSection.tsx`):** Manage faculty profiles (title, department, email, office room) with auto-linked schedule references.
- 📍 **Locations Directory (`LocationsSection.tsx`):** Campus room directory (building, room code, capacity, room type) with active assignment tracking.
- 👨‍💼 **Delegate Approval Lifecycle:** Super admin approval interface (`auth-admin` Edge Function) for reviewing and approving delegate registrations.
- 💬 **Toast Feedback & Deletion Safety:** Real-time feedback alerts (`ToastContainer.tsx`) and confirmation modals (`DeleteConfirmModal.tsx`) to eliminate accidental deletions.

### ⚡ Backend Infrastructure & Realtime Data Engine
- 🗄️ **Normalized Postgres Schema:** 7-table relational architecture (`user_profiles`, `groups`, `professors`, `locations`, `sessions`, `session_groups`, `notifications`) protected by granular Row Level Security (RLS) policies.
- ⚡ **Serverless Deno Edge Functions:** Edge Functions (`auth-admin`, `admin-sessions`, `admin-notifications`, `admin-entities`) enforcing server-side token validation and admin actions.
- 🚀 **High-Performance RPC Function:** `get_schedule_stream(p_group_code)` database RPC function aggregating schedule sessions with linked group codes and professor/location names.
- 🔒 **Production Backend API:** Direct API service (`api.ts` & `dataService.ts`) connected to Supabase. Automatic LocalStorage and mock fallbacks are disabled in production mode.

---

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | [React 19](https://react.dev/) |
| **Language** | [TypeScript 7](https://www.typescriptlang.org/) |
| **Build Tool** | [Vite 8](https://vitejs.dev/) |
| **Backend & DB** | [Supabase](https://supabase.com/) (PostgreSQL, Realtime, RLS) |
| **Edge Compute** | Supabase Edge Functions (Deno Runtime) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + Custom CSS Glassmorphism |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Linter** | [Oxlint](https://oxc.rs/) |
| **Diagnostics** | React Doctor (100/100 audit score) |

---

## 📂 Project Structure

```text
denter/
├── public/                 # Static assets & favicons
├── src/
│   ├── admin/              # Admin Dashboard Application
│   │   ├── components/     # Admin-specific modular UI components
│   │   │   ├── AdminLayout.tsx               # Admin shell layout & tab navigation
│   │   │   ├── DeleteConfirmModal.tsx        # Safe deletion modal
│   │   │   ├── GroupsSection.tsx             # Academic groups management view
│   │   │   ├── LocationsSection.tsx          # Campus locations directory view
│   │   │   ├── NotificationCard.tsx          # Notification list item card
│   │   │   ├── NotificationDialog.tsx        # Announcement creation/edit modal
│   │   │   ├── NotificationsSection.tsx      # Announcements manager view
│   │   │   ├── PinGate.tsx                   # Supabase Auth barrier (PIN bypass removed)
│   │   │   ├── ProfessorsSection.tsx         # Faculty directory manager view
│   │   │   ├── SearchableCombobox.tsx        # Auto-complete combobox with quick-create
│   │   │   ├── SessionExtraFields.tsx        # Session notes & group target inputs
│   │   │   ├── SessionFormModal.tsx          # Master session creation & edit modal
│   │   │   ├── SessionHeaderTitleFields.tsx  # Code, title & module inputs
│   │   │   ├── SessionLocationProfFields.tsx # Location & professor selector fields
│   │   │   ├── SessionTableCards.tsx         # Responsive session table & cards
│   │   │   ├── SessionTypeTimeFields.tsx     # Type, date & time range inputs
│   │   │   ├── SessionsSection.tsx           # Schedule sessions orchestrator view
│   │   │   ├── ToastContainer.tsx            # Floating toast notification feedback
│   │   │   ├── sessionFormHelpers.ts         # Session form validation & defaults
│   │   │   └── useSessionForm.ts             # Session form state hook
│   │   ├── hooks/          # Data service hooks
│   │   │   └── useDataService.ts             # Data state controller & toast dispatcher
│   │   ├── services/       # Persistent storage service
│   │   │   └── dataService.ts                # LocalStorage & Supabase data synchronization
│   │   └── AdminApp.tsx    # Admin module entry & section router
│   ├── assets/             # Images and design assets
│   ├── components/         # Student view modular React components
│   │   ├── FloatingNav.tsx           # Quick navigation pill menu
│   │   ├── FullScheduleDrawer.tsx    # Slide-over full schedule viewer & filter
│   │   ├── GroupSelectorModal.tsx    # Academic group selection modal
│   │   ├── Header.tsx                # Branding header with live time & group selector
│   │   ├── HeroSession.tsx           # Featured live/upcoming session hero card
│   │   ├── MixedCarousel.tsx         # Horizontal stream carousel for upcoming sessions
│   │   ├── NotificationBanner.tsx    # Important promotion alerts & updates
│   │   └── SessionDetailModal.tsx    # Detailed session modal inspector
│   ├── data/               # Mock schedule & notification datasets
│   │   └── mockSchedule.ts
│   ├── hooks/              # Shared custom React hooks
│   │   └── useRealtimeNotifications.ts   # Realtime WebSocket notifications listener
│   ├── lib/                # Third-party service client initializers
│   │   └── supabase.ts                   # Supabase client & fallback configuration
│   ├── services/           # Application API layer
│   │   └── api.ts                        # Supabase RPC & Edge Function API service
│   ├── types/              # TypeScript interfaces & type definitions
│   │   ├── schedule.ts                   # Schedule domain interfaces
│   │   └── supabase.ts                   # Supabase database schema types
│   ├── utils/              # Shared utility modules
│   │   └── routerStore.ts                # Hash-based client router store
│   ├── App.tsx             # Main student application orchestrator & state
│   ├── App.css             # Component-level layout & animation utilities
│   ├── index.css           # Design tokens, variables & glassmorphism theme rules
│   └── main.tsx            # Application entry point & router dispatcher
├── supabase/               # Supabase backend definitions & functions
│   ├── functions/          # Deno Edge Functions
│   │   ├── _shared/        # Shared Edge Function middlewares & client
│   │   ├── admin-entities/ # Groups, Professors & Locations CRUD function
│   │   ├── admin-notifications/ # Announcement management function
│   │   ├── admin-sessions/ # Session management function
│   │   └── auth-admin/     # Auth login, registration & delegate approval function
│   └── migrations/         # PostgreSQL database migrations
│       └── 20260805000000_denter_backend_schema.sql # 7-table schema, RLS & get_schedule_stream RPC
├── docs/                   # Project documentation & architectural decisions
├── DESIGN.md               # Design system specifications & color tokens
├── PRODUCT.md              # Product context & functional requirements
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite configuration
└── package.json            # Dependencies and scripts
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
- **Admin Dashboard:** Append `#admin` to the URL (`http://localhost:5173/#admin`) or click the Admin access toggle. Sign in using approved delegate credentials.

### 🧪 Manual Offline Demo Mode

Automatic mock dataset fallbacks and PIN bypasses are disabled by default for production security. If you wish to run a local offline demonstration without configuring Supabase credentials, you can manually re-link mock mode:

1. **Re-link API Mock Methods (`src/services/api.ts`):**
   Uncomment the `getMockScheduleStream`, `MOCK_NOTIFICATIONS`, `MOCK_GROUPS`, `MOCK_PROFESSORS`, and `MOCK_LOCATIONS` returns in `fetchScheduleStream`, `fetchNotifications`, `fetchGroups`, `fetchProfessors`, and `fetchLocations`.
2. **Re-link LocalStorage Data Service (`src/admin/hooks/useDataService.ts`):**
   Update `useDataService.ts` to instantiate `LocalStorageDataService`:
   ```ts
   const [service] = useState<DataService>(() => new LocalStorageDataService());
   ```
3. **Bypass Admin Auth in Local Dev (`src/admin/components/PinGate.tsx`):**
   Call `sessionStorage.setItem('denter_admin_auth', 'true'); onAuthenticated();` directly inside `LoginForm.handleSubmit`.

---

## 📜 Available Scripts

In the project directory, you can run:

| Command | Description |
| :--- | :--- |
| `npm run dev` | Launches the local dev server using Vite. |
| `npm run build` | Runs TypeScript type checking (`tsc --noEmit`) and compiles for production into `dist/`. |
| `npm run type-check` | Validates TypeScript types across the codebase without emitting files. |
| `npm run lint` | Lints the codebase for potential errors and styling issues using Oxlint. |
| `npm run preview` | Serves the production build locally for verification. |

---

## 🎨 Design System

Denter follows a tailored **"Streaming Wall"** design language:
- **Typography:** Display & labels rendered in `JetBrains Mono`; headlines and body text in `Plus Jakarta Sans`.
- **Glassmorphism:** Multi-layered translucent panels (`backdrop-filter: blur(16px)`).
- **Color System:** Theme-adaptive color tokens detailed in [`DESIGN.md`](file:///root/denter/DESIGN.md).

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

