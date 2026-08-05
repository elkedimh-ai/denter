---
name: Denter
description: Interactive schedule platform for dental school promotion sessions
colors:
  primary: "#f59e0b"
  primary-dark: "#07070b"
  card-dark: "#141420"
  glass-border-dark: "rgba(255, 255, 255, 0.08)"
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
  neutral-bg-light: "#f1f5f9"
  neutral-card-light: "#ffffff"
  text-primary-dark: "#f8fafc"
  text-secondary-dark: "#94a3b8"
  text-muted-dark: "#64748b"
typography:
  display:
    fontFamily: "'JetBrains Mono', monospace"
    fontSize: "clamp(1.875rem, 5vw, 3rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Plus Jakarta Sans', sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.25
  body:
    fontFamily: "'Plus Jakarta Sans', sans-serif"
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
    backgroundColor: "{colors.primary}"
    textColor: "#000000"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "#fbbf24"
---

# Design System: Denter

## Overview

**Creative North Star: "The Streaming Wall"**

Denter is built as an interactive, real-time schedule orchestrator for dental school promotion sessions. Inspired by modern high-density streaming dashboards, it presents upcoming lectures (Cours), labs (TDs/TPs), and exams with clear type-specific visual glows and immediate group-based priority sorting.

The system relies on glassmorphism (`backdrop-filter: blur(16px)`), distinct session-type accent colors (Amber for Lectures, Teal for TDs, Violet for TPs, Red for Exams), and monospace numerical display times (`JetBrains Mono`). Theme adaptability ensures high contrast legibility in both dark and light modes.

**Key Characteristics:**
- Type-specific glow boundaries and badge indicators.
- Monospace temporal displays (`14:30 - 16:00`).
- Priority sorting driven by the student's selected academic group (Group A, B, C, D, or All Groups).
- Smooth motion for overlays, drawers, and notification removal exit sequences.

## Colors

The color system uses dark streaming wall foundations complemented by WCAG-compliant theme adaptive pill text for light mode.

### Primary
- **Lecture Amber** (`#f59e0b` / light `#92400e`): Primary brand accent used for lectures (Cours), main action buttons, and countdown timers.

### Secondary
- **TD Teal** (`#14b8a6` / light `#0f766e`): Accent for directed work (TDs) and location room metadata.
- **TP Violet** (`#8b5cf6` / light `#6d28d9`): Accent for practical lab sessions (TPs).
- **Exam Red** (`#ef4444` / light `#b91c1c`): High-priority accent for exams and urgent alerts.
- **Group Indigo** (`#6366f1` / light `#3730a3`): Accent for group target allocations and selection overlays.

### Neutral
- **Deep Primary Background** (`#07070b` / light `#f1f5f9`): System-wide background layer.
- **Glass Card Surface** (`#141420` / light `#ffffff`): Elevated container surface for cards and modals.
- **Glass Border** (`rgba(255, 255, 255, 0.08)` / light `rgba(15, 23, 42, 0.12)`): Subtle outline for depth definition.

### Named Rules
**The Type Glow Rule.** Every session card carries an outer glow shadow corresponding exactly to its session type (`glow-lecture`, `glow-td`, `glow-tp`, `glow-exam`).

**The Theme Contrast Rule.** In light mode, pill badge text must shift to deep 700/800 shade tokens (`#92400e`, `#0f766e`, `#6d28d9`, `#b91c1c`, `#3730a3`) to ensure a minimum 4.5:1 WCAG contrast ratio.

## Typography

**Display Font:** JetBrains Mono (monospace display for numerals, times, codes, and badges)
**Body Font:** Plus Jakarta Sans (sans-serif for titles, headings, and descriptions)

### Hierarchy
- **Display** (JetBrains Mono 900 Black, `clamp(1.875rem, 5vw, 3rem)`, line-height 1): Large session time numerals (`14:30`).
- **Headline** (Plus Jakarta Sans 800 ExtraBold, `1.25rem`, line-height 1.25): Module titles and modal section headers.
- **Title** (Plus Jakarta Sans 700 Bold, `1rem`, line-height 1.3): Card titles and search input text.
- **Body** (Plus Jakarta Sans 400/500, `0.875rem`, line-height 1.5): Session descriptions and professor metadata.
- **Label** (JetBrains Mono 700 Bold, `0.625rem - 0.75rem`, uppercase, letter-spacing 0.05em): Session type badges, group badges, and countdown timer pills.

## Layout

Layouts adapt seamlessly between phone viewports and wide desktop displays.

- **Header Bar:** Sticky top glass bar (`glass-pill`) with 34-36px touch targets.
- **Stream Carousel:** Horizontal snap-scrolling list (`snap-carousel`) with fixed card widths (`230px` mobile to `280px` desktop) and `content-visibility: auto`.
- **Full Schedule Drawer:** Slide-out side panel (`max-w-xl`) with search filter bar and full schedule listing.
- **Admin Shell (`AdminLayout.tsx`):** Header bar with active tab pills (`Sessions`, `Notifications`, `Groups`, `Professors`, `Locations`), quick stats overview, action triggers, and logout pill control.

## Elevation & Depth

Depth is established through frosted glass translucent layering (`backdrop-filter: blur(16px)`), combined with soft offset shadows (`0 10px 30px -10px rgba(0,0,0,0.5)`) and type-colored ambient radial glows.

### Shadow Vocabulary
- **Card Ambient Shadow** (`box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.5)`): Standard elevation at rest for session cards and modals.
- **Lecture Glow** (`box-shadow: 0 0 35px -5px rgba(245, 158, 11, 0.25)`): Ambient glow border for lectures.
- **Exam Glow** (`box-shadow: 0 0 40px 0px rgba(239, 68, 68, 0.35)`): Intense glow boundary for exams.
- **Modal Overlay Backdrop** (`backdrop-filter: blur(12px)`, `rgba(7, 7, 11, 0.75)`): Deep dimming backdrop for form modals and deletion alerts.

### Named Rules
**The Glass Depth Rule.** Surfaces use translucent backgrounds (`rgba(20, 20, 32, 0.85)`) over dark canvas rather than solid flat fills, creating optical depth behind sticky headers and floating bottom navigation.

**The Modal Focus Rule.** Modal dialogs (`SessionFormModal`, `DeleteConfirmModal`) use centered glass containers (`bg-[var(--bg-card)]`) with elevated 1px glass borders (`border-white/10`) and high z-index layering (`z-50`).

## Shapes

- **Card Outer Radius:** `20px` (`rounded-2xl`).
- **Pill Controls & Badges:** `9999px` (`rounded-full`).
- **Input Fields & Drawer Items:** `12px` (`rounded-xl`).

## Components

### Buttons
- **Shape:** Rounded pill (`rounded-full`) or rounded rectangle (`rounded-xl`, 12px).
- **Primary:** Background Amber-500 (`#f59e0b`), text black (`#000000`), font-mono extra-bold, min touch target 44px on mobile.
- **Hover / Focus:** Scale transform (`scale-102`), border glow shift, and active scale down (`scale-98`).

### Chips / Badges
- **Style:** Theme-adaptive pill classes (`.pill-lecture`, `.pill-td`, `.pill-tp`, `.pill-exam`, `.pill-group`).
- **State:** Selected filter tab uses full solid Amber-500 fill with black text; unselected tabs use card background with glass border.

### Cards / Containers
- **Corner Style:** `20px` radius (`glass-card`).
- **Background:** `--bg-card` with 1px glass border (`--bg-glass-border`).
- **Dedicated Priority Ring:** Cards matching the active user's chosen group display a subtle accent ring (`ring-1 ring-amber-500/40`).

### Navigation
- **Floating Bottom Pill (`FloatingNav.jsx`):** Fixed bottom glass capsule bar housing section navigation (`Overview`, `Schedule`, `Groups`).
- **Admin Tab Navigation (`AdminLayout.tsx`):** Glass pill bar with active tab high-contrast styling and icon badges.

### Admin Form Controls & Searchable Combobox (`SearchableCombobox.tsx`)
- **Input Fields:** Semi-transparent glass inputs (`bg-white/5` dark, `bg-slate-100` light) with `rounded-xl` (12px) borders and focus ring (`ring-2 ring-amber-500/50`).
- **Searchable Combobox:** Floating options dropdown overlay (`max-h-60 overflow-y-auto`) with real-time filtering and an inline `+ Quick Create` action trigger button.

### Feedback Toasts (`ToastContainer.tsx`)
- **Position:** Fixed top-right floating container (`top-4 right-4 z-50`).
- **Visual Coding:**
  - **Success:** Emerald border (`border-emerald-500/30`), emerald background glow (`bg-emerald-500/10`), checkmark icon.
  - **Error:** Red border (`border-red-500/30`), red background glow (`bg-red-500/10`), alert icon.
  - **Info:** Amber border (`border-amber-500/30`), amber background glow (`bg-amber-500/10`), info icon.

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

