# Product Context: Denter

## Vision
Denter is an interactive, real-time schedule orchestrator for dental school promotion sessions. It provides dental students with an instant, public overview of upcoming lectures (Cours), labs (TDs/TPs), and exams, prioritized dynamically by their selected group (Group A, B, C, D, or All Groups).

In addition to the public streaming wall, Denter equips promotion delegates and department administrators with a Supabase Auth-secured **Admin Management Suite** (`#admin`) to manage schedule sessions, post emergency announcements, track group capacities, maintain faculty and classroom directories in real time, and manage delegate access approval workflows.

## Target Audience
- **Primary Users (Students):** Dental school students who need fast, zero-friction access to their daily and weekly schedules without logging in.
- **Administrative Users (Delegates & Faculty):** Promotion delegates, academic staff, and administration personnel who publish, edit, and organize schedule sessions, room changes, emergency alerts, professor assignments, group capacity configurations, and delegate approval requests.

## Product Invariants
- **Public Frictionless Access for Students:** Zero authentication or login required for students viewing live schedule streaming data.
- **Strict Supabase Authentication Security:** Administrative access is exclusively authenticated via Supabase Auth (email/password with delegate approval verification). Hardcoded emergency PIN gates have been permanently removed to eliminate authentication bypass vulnerabilities.
- **Production Backend Integrity & Manual Demo Mode:** Automatic LocalStorage and mock dataset fallbacks are disabled in production mode to enforce strict reliance on live backend services. Developers testing locally without Supabase can manually re-link demo datasets by uncommenting mock returns in `api.ts` or switching to `LocalStorageDataService` in `useDataService.ts`.
- **Role-Based Access Control & Delegate Lifecycle:** Gated user roles (`super_admin`, `delegate`) with a multi-step registration approval flow (`pending`, `active`, `rejected`).
- **Dynamic Group Prioritization:** Selecting an academic group (e.g. Group B) immediately shifts Group B sessions to the highest visual priority across hero displays and stream carousels (`sortSessionsByGroupPriority`).
- **Normalized Data Architecture & Relational Integrity:** Schedule sessions reference normalized entity identifiers (`professor_id`, `location_id`, and `group_id` via `session_groups`) backed by Postgres foreign keys, indexes, and custom RPC functions (`get_schedule_stream`).
- **Zero Data Loss & Safe Operations:** Destructive actions require explicit user confirmation via modal barriers (`DeleteConfirmModal.tsx`), backed by real-time toast feedback notifications (`ToastContainer.tsx`).
- **Visual Clarity & High Contrast:** Type-specific visual glows (Amber = Cours, Teal = TDs, Violet = TPs, Red = Exams) with WCAG AAA compliant contrast across both light and dark display modes.
- **Real-Time Synchronized Streaming:** Live database changes (such as promotion alerts) stream instantly to connected clients via Supabase Realtime WebSocket subscriptions (`useRealtimeNotifications.ts`).
- **Responsive & Accessible UI:** Full touch optimization with 44px minimum targets across mobile, tablet, and desktop viewports, maintaining a 100/100 React Doctor quality score.

## Core Product Capabilities

### 1. Student Streaming Dashboard
- **Live Status Stream:** Real-time indicator badges (`LIVE NOW`, `UPCOMING`, `TODAY`, `LATER`) with live countdown timers rendered in `JetBrains Mono`.
- **Academic Group Filter:** Dynamic filtering and priority re-ordering by group allocation (Group A, B, C, D, or Whole Promotion).
- **Full Schedule Browser:** Expandable slide-over drawer (`FullScheduleDrawer.tsx`) with search filter bar, session type toggles, and date range filters.
- **Real-Time Announcements Banner:** Dismissible, priority-coded alert banners (`URGENT`, `WARNING`, `INFO`) automatically synchronized via real-time WebSocket subscriptions.
- **Session Detail Inspector:** Modal inspector (`SessionDetailModal.tsx`) showing detailed course information, module codes, assigned professors, room locations, descriptions, and required lab materials.
- **Theme Selector:** High-contrast Dark and Light display modes with persistent user theme preferences.

### 2. Admin Management Suite (`#admin`)
- **Supabase Authentication Access Gate:** Secure login via Supabase Auth (email/password with delegate status checking). Emergency PIN bypass is strictly disabled.
- **Sessions Orchestrator:** Create, edit, and delete schedule sessions (`SessionsSection.tsx`) with modular form sub-components, automated collision-free UUID session code generation (`SES-...`), duration calculations, group targeting, and professor/location binding.
- **Searchable Combobox & Quick-Create:** Select existing professors and room locations or create missing entries inline on-the-fly inside session forms via `SearchableCombobox.tsx`.
- **Notifications Center:** Create, update, toggle active states, and delete promotion announcements (`NotificationsSection.tsx`) with priority visual coding (`URGENT`, `WARNING`, `INFO`) and instant client streaming.
- **Groups Directory:** Create and monitor academic groups (`GroupsSection.tsx`), track student counts, and inspect live linked session counts.
- **Professors Directory:** Manage faculty profiles (`ProfessorsSection.tsx`) (titles, departments, emails, office rooms) and automatically track linked schedule references.
- **Locations Directory:** Manage campus classrooms (`LocationsSection.tsx`) (room codes, buildings, capacities, room types) and track active assignment statistics.
- **Delegate Approval Workflow:** Super admin approval interface (`auth-admin` Edge Function) to review pending delegate registrations and grant or reject platform access.

### 3. Backend Architecture & Production Data Infrastructure
- **Supabase PostgreSQL Database:** Normalized 7-table schema (`user_profiles`, `groups`, `professors`, `locations`, `sessions`, `session_groups`, `notifications`) with Row Level Security (RLS) policies enforcing strict write protection for active admins while allowing public read access.
- **High-Performance RPC Function:** Optimized `get_schedule_stream(p_group_code)` database RPC function delivering pre-aggregated session JSON payloads with linked groups and entity names in a single database query.
- **Serverless Edge Functions:** Deno-based Edge Functions (`auth-admin`, `admin-sessions`, `admin-notifications`, `admin-entities`) handling secure administrative mutations, password authentication, and delegate approvals.
- **Production API Service:** Direct API client (`api.ts` & `dataService.ts`) interacting with Supabase cloud services.
