---
name: Denter
description: Interactive schedule platform for dental school promotion sessions
colors:
  primary: "#09b3f6"
  primary-dark: "#011922"
  card-dark: "#044862"
  glass-border-dark: "rgba(157, 225, 251, 0.15)"
  sky-aqua-50: "#e6f7fe"
  sky-aqua-100: "#cef0fd"
  sky-aqua-200: "#9de1fb"
  sky-aqua-300: "#6bd1fa"
  sky-aqua-400: "#3ac2f8"
  sky-aqua-500: "#09b3f6"
  sky-aqua-600: "#078fc5"
  sky-aqua-700: "#056b94"
  sky-aqua-800: "#044862"
  sky-aqua-900: "#022431"
  sky-aqua-950: "#011922"
  lecture-amber: "#f59e0b"
  lecture-text-light: "#92400e"
  td-teal: "#14b8a6"
  td-text-light: "#0f766e"
  tp-violet: "#8b5cf6"
  tp-text-light: "#6d28d9"
  exam-red: "#ef4444"
  exam-text-light: "#b91c1c"
  group-indigo: "#6366f1"
  group-text-light: "#3730a3"
  neutral-bg-light: "#e6f7fe"
  neutral-card-light: "#ffffff"
  text-primary-dark: "#e6f7fe"
  text-secondary-dark: "#9de1fb"
  text-muted-dark: "#6bd1fa"
typography:
  display:
    fontFamily: "'JetBrains Mono', monospace"
    fontSize: "clamp(1.875rem, 5vw, 3rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Montserrat', sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.25
  body:
    fontFamily: "'Google Sans', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'JetBrains Mono', monospace"
    fontSize: "0.625rem"
    fontWeight: 700
    letterSpacing: "0.05em"
rounded:
  sm: "6px"
  md: "12px"
  lg: "20px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.sky-aqua-500}"
    textColor: "#000000"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.sky-aqua-400}"
---

# Design System: Denter

## Overview

**Creative North Star: "The Sky Aqua Wall"**

Denter is built as an interactive, real-time schedule orchestrator for dental school promotion sessions. Inspired by modern high-density streaming dashboards, it presents upcoming lectures (Cours), labs (TDs/TPs), and exams with clear type-specific visual glows and immediate group-based priority sorting over a deep Sky Aqua canvas.

The system relies on glassmorphism (`backdrop-filter: blur(16px)`), distinct session-type accent colors (Amber for Lectures, Teal for TDs, Violet for TPs, Red for Exams), Sky Aqua interactive action accents (`#09b3f6`), and monospace numerical display times (`JetBrains Mono`). Theme adaptability ensures high contrast legibility in both dark and light modes.

**Key Characteristics:**
- Type-specific glow boundaries and badge indicators.
- Sky Aqua interactive action accents and focus indicators (`#09b3f6`).
- Monospace temporal displays (`14:30 - 16:00`).
- Priority sorting driven by the student's selected academic group (Group A, B, C, D, or All Groups).
- Smooth motion for overlays, drawers, and notification removal exit sequences.

## Colors

The color system uses deep Sky Aqua streaming wall foundations (`#011922` / `#022431`) complemented by WCAG-compliant theme adaptive pill text for light mode.

### Primary
- **Sky Aqua Accent** (`#09b3f6` / light `#078fc5`): Primary brand action accent used for active buttons, tab selection, focus rings, and priority badges.
- **Lecture Amber** (`#f59e0b` / dark text `#fde047` / light `#92400e`): Category accent for lectures (Cours) and session countdown badges.

### Secondary
- **TD Teal** (`#14b8a6` / dark text `#5eead4` / light `#0f766e`): Accent for directed work (TDs) and location room metadata.
- **TP Violet** (`#8b5cf6` / dark text `#e9d5ff` / light `#6d28d9`): Accent for practical lab sessions (TPs) with WCAG AAA compliant text contrast.
- **Exam Red** (`#ef4444` / dark text `#fca5a5` / light `#b91c1c`): High-priority accent for exams and urgent alerts with WCAG AA compliant text contrast.
- **Group Indigo** (`#6366f1` / dark text `#c7d2fe` / light `#3730a3`): Accent for group target allocations and selection overlays.

### Neutral
- **Deep Primary Background** (`#011922` / light `#e6f7fe`): System-wide background layer.
- **Secondary Surface** (`#022431` / light `#cef0fd`): Container sub-layer and drawer header surface.
- **Glass Card Surface** (`#044862` / light `#ffffff`): Elevated container surface for cards and modals.
- **Glass Border** (`rgba(157, 225, 251, 0.15)` / light `rgba(5, 107, 148, 0.15)`): Subtle outline for depth definition.

### Named Rules
**The Type Glow Rule.** Every session card carries an outer glow shadow corresponding exactly to its session type (`glow-lecture`, `glow-td`, `glow-tp`, `glow-exam`).

**The Theme Contrast Rule.** In light mode, pill badge text must shift to deep 700/800 shade tokens (`#92400e`, `#0f766e`, `#6d28d9`, `#b91c1c`, `#3730a3`) to ensure a minimum 4.5:1 WCAG contrast ratio.

## Typography

**Display Font:** JetBrains Mono (monospace display for numerals, times, codes, and badges)
**Headline Font:** Montserrat (sans-serif for module titles and section headers)
**Body Font:** Google Sans (sans-serif for body, titles, descriptions, and UI text)

### Hierarchy
- **Display** (JetBrains Mono 900 Black, `clamp(1.875rem, 5vw, 3rem)`, line-height 1): Large session time numerals (`14:30`).
- **Headline** (Montserrat 800 ExtraBold, `1.25rem`, line-height 1.25): Module titles and modal section headers.
- **Title** (Montserrat / Google Sans 700 Bold, `1rem`, line-height 1.3): Card titles and search input text.
- **Body** (Google Sans 400/500, `0.875rem`, line-height 1.5): Session descriptions and professor metadata.
- **Label** (JetBrains Mono 700 Bold, `0.625rem - 0.75rem`, uppercase, letter-spacing 0.05em): Session type badges, group badges, and countdown timer pills.

## Layout

Layouts adapt seamlessly between phone viewports and wide desktop displays with an un-crowded, breathable mobile visual rhythm.

- **Header Bar:** Sticky top glass bar (`glass-pill`) with 34-36px touch targets and generous mobile padding (`px-4 py-2.5`).
- **Main Overview Rhythm:** Vertical section spacing (`space-y-4 sm:space-y-6`) creating distinct breathing room between notifications, hero sessions, and carousels.
- **Hero Card:** Expanded mobile card padding (`p-5 sm:p-7`) with comfortable badge gaps (`gap-2.5`) and metadata row spacing.
- **Stream Carousel:** Horizontal snap-scrolling list (`snap-carousel`) with wider mobile card widths (`255px` mobile to `290px` desktop), 20px card padding (`p-5`), and 16–20px card gaps (`gap-4 sm:gap-5`).
- **Schedule Calendar Tab (`ScheduleCalendar.tsx`):** Inline two-mode calendar view (`max-w-4xl mx-auto`) replacing the former slide-out drawer. Daily agenda mode with search/filter toolbar and compact time-block session cards, monthly dot-grid mode with 7-column responsive day cells. Container padding (`px-3 sm:px-4`), bottom clearance (`pb-24`) above the floating nav.
- **Admin Shell (`AdminLayout.tsx`):** Header bar with active tab pills (`Sessions`, `Notifications`, `Groups`, `Professors`, `Locations`), quick stats overview, action triggers, and logout pill control.

## Elevation & Depth

Depth is established through frosted glass translucent layering (`backdrop-filter: blur(16px)`), combined with soft offset shadows (`0 10px 30px -10px rgba(1, 25, 34, 0.6)`) and type-colored ambient radial glows.

### Shadow Vocabulary
- **Card Ambient Shadow** (`box-shadow: 0 10px 30px -10px rgba(1, 25, 34, 0.6)`): Standard elevation at rest for session cards and modals.
- **Lecture Glow** (`box-shadow: 0 0 35px -5px rgba(245, 158, 11, 0.25)`): Ambient glow border for lectures.
- **TD Glow** (`box-shadow: 0 0 35px -5px rgba(20, 184, 166, 0.25)`): Ambient glow border for directed work sessions.
- **TP Glow** (`box-shadow: 0 0 35px -5px rgba(139, 92, 246, 0.25)`): Ambient glow border for lab practical sessions.
- **Exam Glow** (`box-shadow: 0 0 40px 0px rgba(239, 68, 68, 0.35)`): Intense glow boundary for exams.
- **Modal Overlay Backdrop** (`backdrop-filter: blur(12px)`, `rgba(1, 25, 34, 0.75)`): Deep dimming backdrop for form modals and deletion alerts.

### Named Rules
**The Glass Depth Rule.** Surfaces use translucent backgrounds (`rgba(2, 36, 49, 0.85)`) over dark canvas rather than solid flat fills, creating optical depth behind sticky headers and floating bottom navigation.

**The Modal Focus Rule.** Modal dialogs (`SessionFormModal`, `DeleteConfirmModal`) use centered glass containers (`bg-[var(--bg-card)]`) with elevated 1px glass borders (`border-[var(--bg-glass-border)]`) and high z-index layering (`z-50`).

## Shapes

- **Card Outer Radius:** `20px` (`rounded-2xl`).
- **Pill Controls & Badges:** `9999px` (`rounded-full`).
- **Input Fields & Drawer Items:** `12px` (`rounded-xl`).

## Components

### Buttons
- **Shape:** Rounded pill (`rounded-full`) or rounded rectangle (`rounded-xl`, 12px).
- **Primary:** Background Sky Aqua 500 (`#09b3f6`), text black (`#000000`), font-sans extra-bold, min touch target 44px on mobile.
- **Hover / Focus:** Background Sky Aqua 400 (`#3ac2f8`), scale transform (`scale-102`), border glow shift, and active scale down (`scale-98`).

### Chips / Badges
- **Style:** Theme-adaptive pill classes (`.pill-lecture`, `.pill-td`, `.pill-tp`, `.pill-exam`, `.pill-group`).
- **State:** Selected filter tab uses full solid Sky Aqua 500 (`#09b3f6`) fill with black text; unselected tabs use card background with glass border.

### Cards / Containers
- **Corner Style:** `20px` radius (`glass-card`).
- **Background:** `--bg-card` (`#044862`) with 1px glass border (`--bg-glass-border`).
- **Dedicated Priority Ring:** Cards matching the active user's chosen group display a subtle accent ring (`ring-1 ring-sky-aqua-500/40`).

### Navigation
- **Floating Bottom Pill (`FloatingNav.tsx`):** Fixed bottom glass capsule bar housing section navigation (`Overview`, `Schedule`, `Groups`). Overview and Schedule are full inline tab views with active Sky Aqua pill styling (`bg-sky-aqua-500 text-black font-extrabold`); Groups opens a modal overlay.
- **Admin Tab Navigation (`AdminLayout.tsx`):** Glass pill bar with active Sky Aqua tab styling and icon badges.

### Schedule Calendar (`ScheduleCalendar.tsx`)
- **View Toggle:** Segmented pill control (`rounded-full`) inside a `bg-[var(--bg-card)]` container with glass border. Two tab buttons using Sky Aqua 500 active fill; icons (`CalendarDays`, `Calendar`) left of label.
- **Date Navigation Bar:** Centered date/month heading with `ChevronLeft`/`ChevronRight` arrow buttons (`glass-card`, `rounded-full`) and a "Today" jump pill (`bg-[var(--bg-card)]`, `rounded-full`, `text-xs`).
- **Daily Time-Block Cards:** `glass-card` with `rounded-xl` (12px), compact padding (`p-3`), type glow (`glow-lecture`, `glow-td`, `glow-tp`, `glow-exam`). Row layout: left column (type pill + group badge + title + professor/room metadata), right column (monospace start/end time). Hover: `border-sky-aqua-500/40`.
- **Monthly Grid Cells:** `bg-[var(--bg-card)]` with `rounded-lg` (8px), `border border-[var(--bg-glass-border)]`, min height 52px mobile / 64px desktop. Day number + up to 4 session-type colored dots (`w-1.5 h-1.5 rounded-full`). Today: `ring-2 ring-sky-aqua-500 ring-inset` with `bg-[var(--bg-card-hover)]`. Selected: `bg-sky-aqua-500 text-black`. Past days: `opacity-40`. Out-of-month: `opacity-20`. Tap navigates to daily view.
- **Search & Filter Toolbar (daily only):** Search input with `Search` icon (`bg-[var(--bg-card)]`, `rounded-xl`, focus `border-sky-aqua-500/50`). Type filter pills using existing `pill-*` classes for active state, glass card background for inactive.
- **Empty State:** Centered `CalendarOff` icon (50% opacity) with muted text.

### Admin Form Controls & Searchable Combobox (`SearchableCombobox.tsx`)
- **Input Fields:** Semi-transparent glass inputs (`bg-[var(--bg-card-hover)]`) with `rounded-xl` (12px) borders and focus ring (`ring-2 ring-sky-aqua-500`).
- **Searchable Combobox:** Floating options dropdown overlay (`max-h-60 overflow-y-auto`) with real-time filtering and an inline `+ Quick Create` action trigger button.

### Feedback Toasts (`ToastContainer.tsx`)
- **Position:** Fixed top-right floating container (`top-4 right-4 z-50`).
- **Visual Coding:**
  - **Success:** Emerald border (`border-emerald-500/30`), emerald background glow (`bg-emerald-500/10`), checkmark icon.
  - **Error:** Red border (`border-red-500/30`), red background glow (`bg-red-500/10`), alert icon.
  - **Info:** Sky Aqua border (`border-sky-aqua-500/30`), Sky Aqua background glow (`bg-sky-aqua-500/10`), info icon.

## Do's and Don'ts

### Do:
- **Do** format display times using uppercase monospace font (`JetBrains Mono`).
- **Do** prioritize sessions for the user's selected group to the top of the hero display and carousel stream.
- **Do** use theme-adaptive pill classes (`pill-lecture`, `pill-group`, etc.) to guarantee high-contrast readability in both dark and light themes.
- **Do** use `DeleteConfirmModal` for all destructive admin actions with clear entity name context.

### Don't:
- **Don't** use generic default blue/grey colors for session badges; adhere strictly to the type accent tokens.
- **Don't** perform sudden DOM state removal without exit keyframe choreography (e.g. use `animate-slideOutRight` for notification dismissals).
- **Don't** add side-tab vertical bar indicators; use soft glass borders and type glows instead.
- **Don't** perform direct silent deletions in the admin suite without user confirmation.


