# Product Context: Denter

## Vision
Denter is an interactive, real-time schedule orchestrator for dental school promotion sessions. It provides dental students with an instant, public overview of upcoming lectures (Cours), labs (TDs/TPs), and exams, prioritized dynamically by their selected group (Group A, B, C, D, or All Groups).

In addition to the public streaming wall, Denter equips promotion delegates and department administrators with a PIN-secured **Admin Management Suite** (`#admin`) to manage schedule sessions, post emergency announcements, track group capacities, and maintain faculty and classroom directories in real time.

## Target Audience
- **Primary Users (Students):** Dental school students who need fast, zero-friction access to their daily and weekly schedules without logging in.
- **Administrative Users (Delegates & Faculty):** Promotion delegates, academic staff, and administration personnel who publish, edit, and organize schedule sessions, room changes, emergency alerts, professor assignments, and group capacity configurations.

## Product Invariants
- **Public Frictionless Access for Students:** Zero authentication or login required for students viewing live schedule streaming data.
- **PIN-Protected Admin Security:** All write, update, and delete administrative capabilities are gated behind PIN-based session authentication (`PinGate.tsx`).
- **Dynamic Group Prioritization:** Selecting an academic group (e.g. Group B) immediately shifts Group B sessions to the highest visual priority across hero displays and stream carousels.
- **Normalized Data & Relational Integrity:** Schedule sessions reference normalized entity identifiers (`professorId`, `locationId`) with seamless fallback resolution, maintaining clean relational bounds across professors, rooms, groups, and sessions.
- **Zero Data Loss & Safe Operations:** Destructive actions require explicit user confirmation via modal barriers (`DeleteConfirmModal.tsx`), backed by real-time toast feedback notifications.
- **Visual Clarity & High Contrast:** Type-specific visual glows (Amber = Cours, Teal = TDs, Violet = TPs, Red = Exams) with WCAG AAA compliant contrast across both light and dark display modes.
- **Responsive & Accessible UI:** Full touch optimization with 44px minimum targets across mobile, tablet, and desktop viewports, with a 100/100 React Doctor quality score.

## Core Product Capabilities

### 1. Student Streaming Dashboard
- **Live Status Stream:** Real-time indicator badges (`LIVE NOW`, `UPCOMING`, `TODAY`, `LATER`) with live countdown timers.
- **Academic Group Filter:** Dynamic filtering and priority re-ordering by group allocation.
- **Full Schedule Browser:** Expandable drawer with search, type toggle filters, and date range filters.
- **Promotion Announcements Banner:** Dismissible, priority-coded alert banners for room shifts and exam announcements.

### 2. Admin Management Suite (`#admin`)
- **Sessions Orchestrator:** Create, edit, and delete schedule sessions with UUID session code generation, duration calculations, group targeting, and professor/location binding.
- **Searchable Combobox & Quick-Create:** Select existing professors and room locations or create missing entries inline on-the-fly inside the session modal.
- **Notifications Manager:** Create, update, toggle active states, and delete promotion announcements with priority styling (`URGENT`, `WARNING`, `INFO`).
- **Groups Directory:** Create and monitor academic groups, track student counts, and inspect live linked session stats.
- **Professors Directory:** Manage faculty profiles (titles, departments, emails, office rooms) and automatically track linked schedule references.
- **Locations Directory:** Manage campus classrooms (room codes, buildings, capacities, room types) and track active assignment statistics.

