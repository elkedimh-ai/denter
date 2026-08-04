# 🦷 Denter

> **Interactive, real-time schedule orchestrator and streaming dashboard for dental school promotion sessions.**

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Oxlint](https://img.shields.io/badge/Oxlint-1.75-FF8B00?style=for-the-badge)](https://oxc.rs/)

---

## 📌 Overview

**Denter** provides dental school students with instant, zero-friction, public access to their daily and weekly schedules. Designed around the concept of a **"Streaming Wall"**, Denter dynamically organizes and prioritizes lectures (*Cours*), laboratory sessions (*TDs* and *TPs*), and exams based on the student's selected academic group.

Whether on mobile, tablet, or desktop, students can check real-time session statuses, countdown timers, room allocations, and urgent promotion announcements without needing to sign in.

---

## ✨ Key Features

- ⚡ **Zero-Friction Access:** No authentication or setup required. Students view live schedules instantly.
- 🎯 **Dynamic Group Prioritization:** Instant sorting and filtering customized for Academic Groups (**Group A, B, C, D, or All Groups**).
- 🏷️ **Type-Specific Visual Coding:** Distinct visual glows, border accents, and high-contrast badges for each session type:
  - 🟡 **Cours (Lectures):** Amber (`#f59e0b`)
  - 🟢 **TDs (Directed Labs):** Teal (`#14b8a6`)
  - 🟣 **TPs (Practical Labs):** Violet (`#8b5cf6`)
  - 🔴 **Exams:** Red (`#ef4444`)
- ⏱️ **Real-Time Streaming Dashboard:** Live status indicators (`LIVE NOW`, `UPCOMING`, `TODAY`, `LATER`) with live countdown timers in `JetBrains Mono`.
- 📁 **Full Schedule Drawer & Filtering:** Expandable schedule browser with search, date range filtering, and session type toggles.
- 🌗 **Light & Dark Theme Support:** Seamless dark streaming wall & light mode styles with WCAG AAA compliant text contrast.
- 🔔 **Interactive Announcements:** Dismissible, priority-coded alert banners for room shifts, exam notices, and schedule updates.
- 📱 **Mobile-First & Touch Optimized:** Glassmorphism UI with 44px touch targets, mobile drawer overlays, and floating quick navigation.

---

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | [React 19](https://react.dev/) |
| **Language** | [TypeScript 7](https://www.typescriptlang.org/) |
| **Build Tool** | [Vite 8](https://vitejs.dev/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + Custom CSS Glassmorphism |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Linter** | [Oxlint](https://oxc.rs/) |

---

## 📂 Project Structure

```text
denter/
├── public/                 # Static assets & favicons
├── src/
│   ├── assets/             # Images and design assets
│   ├── components/         # Modular React components
│   │   ├── FloatingNav.tsx           # Quick navigation pill menu
│   │   ├── FullScheduleDrawer.tsx    # Slide-over full schedule viewer & filter
│   │   ├── GroupSelectorModal.tsx    # Academic group selection modal
│   │   ├── Header.tsx                # Branding header with live time & group selector
│   │   ├── HeroSession.tsx           # Featured live/upcoming session hero card
│   │   ├── MixedCarousel.tsx         # Horizontal stream carousel for upcoming sessions
│   │   ├── NotificationBanner.tsx    # Important promotion alerts & updates
│   │   └── SessionDetailModal.tsx    # Detailed session modal inspector
│   ├── data/               # Mock schedule & notification datasets
│   ├── types/              # TypeScript interfaces & type definitions
│   │   └── schedule.ts
│   ├── App.tsx             # Main application orchestrator & state
│   ├── App.css             # Component-level layout & animation utilities
│   ├── index.css           # Design tokens, variables & glassmorphism theme rules
│   └── main.tsx            # Application entry point
├── docs/                   # Project documentation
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

Open your browser and navigate to `http://localhost:5173`.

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
