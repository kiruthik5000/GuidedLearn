# End-to-End Frontend Redesign Plan (GuidedLearn)

## 1. Overview & Aesthetic Direction
- **Design Read**: High-precision interactive learning platform SPA for developers & self-learners. Engineered, dark-slate aesthetic with electric emerald and cyan accents. Strictly **no-AI slop** (no cliché purple gradients, floating mesh blobs, or generic cards).
- **Design Dials**:
  - `DESIGN_VARIANCE`: 7 (Asymmetric section layouts, distinct component rhythms)
  - `MOTION_INTENSITY`: 6 (Tactile button physics, SVG bezier line drawing, smooth drawer transitions)
  - `VISUAL_DENSITY`: 4 (Airy headers, high readability, compact data cards)
- **Palette Lock**:
  - Background: Deep Slate Navy (`#0B132B`, `#0F172A`)
  - Surfaces: Slate Midnight (`#1E293B`, `#171F33`)
  - Accent Primary: Electric Emerald (`#10B981`) & Cyber Cyan (`#06B6D4`)
  - Status & Error System:
    - **Error**: High-contrast Coral Red (`#EF4444`) on dark red tint (`#450A0A`), WCAG AA compliant text (`#FCA5A5`)
    - **Warning**: Warm Amber (`#F59E0B`) on dark amber tint (`#451A03`)
    - **Success**: Emerald (`#10B981`) on dark emerald tint (`#064E3B`)
    - **Info**: Electric Cyan (`#38BDF8`) on dark cyan tint (`#082F49`)

---

## 2. Essential Design Principles for Error & Information Display
1. **Contextual Inline Errors**: Form fields (Login, Register, Modals) display explicit error messages below the input with red border state indicators. No swallowed errors or reliance on plain alert popups.
2. **System Status Banners & Global Toast System**: Floating alerts with auto-dismiss timers, distinct severity icons (Error, Warning, Success, Info), and clear retry actions.
3. **Skeleton Loading & Empty States**: Empty states explain *why* content is missing and provide a direct 1-click CTA to fix it (e.g. "No enrolled roadmaps yet" -> "Discover Roadmaps"). Skeleton loaders match component geometry during async data fetches.
4. **Tactile Feedback**: Interactive elements provide physical push effects (`scale-[0.98]`, `-translate-y-[1px]`), clear focus rings (`ring-2 ring-emerald-500/50`), and explicit disabled states.

---

## 3. Redesign Component Scope

### Component 1: Theme & Assets (`index.html`, `index.css`, `App.css`)
- Replace CDN Tailwind with clean CSS variable system and typography setup.
- Inter & JetBrains Mono font pairing.
- Custom custom scrollbar and backdrop blur styles.

### Component 2: Global Shell & Router (`App.jsx`)
- Sleek top navigation bar with active route indicators, user profile dropdown, streak badge, and logout action.
- Global accessible Toast Notification system for system alerts and API feedback.

### Component 3: Landing Gateway (`LandingPage.jsx`)
- Asymmetric split-screen hero section.
- Live path visualization preview card.
- Capability grid featuring learning streaks, interactive nodes, and evaluation quizzes.

### Component 4: Authentication (`LoginPage.jsx`, `RegisterPage.jsx`)
- Centered card with crisp border highlights.
- Top-aligned labels, inline error messages below inputs, and real-time password validation feedback.
- Accessible form state indicators.

### Component 5: Learning Dashboard (`Dashboard.jsx`)
- **Stats Summary**: 4 key metrics (Enrolled Paths, Completed Nodes, Global Rank, Streak) with mini trend badges.
- **Enrolled Roadmaps Grid**: Card view with completion percentage bar, progress stats, and unenroll modal triggers.
- **Discover Roadmaps Grid**: Search bar, category filter pills, and 1-click enroll buttons.
- **Seeding & Modal Dialogs**: Backdrop blur overlays with explicit action buttons and escape keys.

### Component 6: Winding Roadmap Visualizer (`RoadmapView.jsx`)
- Serpentine interactive path visualizer with animated SVG bezier curves.
- Glowing active connections and distinct status nodes (`DONE`, `IN_PROGRESS`, `NOT_STARTED`, `OPTIONAL`).
- Sliding Node Detail Drawer with resource tabs, progress toggles, and status updates.

### Component 7: Quiz & SQL Testing Modules (`QuizPanel.jsx`, `QuizView.jsx`, `SqlTestPanel.jsx`)
- **Quiz Engine**: Question cards with option selection, immediate rationale feedback on correct/incorrect answers, and final score overview.
- **SQL / Code Executor**: Code editor layout, query execution output, formatted data table results, and detailed syntax error logs.

---

## 4. Step-by-Step Execution Plan
- [ ] Step 1: Update design tokens, typography, and base CSS in `index.html` and `index.css`.
- [ ] Step 2: Redesign `App.jsx` global shell and toast notifications.
- [ ] Step 3: Redesign `LandingPage.jsx`.
- [ ] Step 4: Redesign `LoginPage.jsx` & `RegisterPage.jsx` with error display principles.
- [ ] Step 5: Redesign `Dashboard.jsx` with stats, modals, and pathway grids.
- [ ] Step 6: Redesign `RoadmapView.jsx` interactive visualizer and drawer.
- [ ] Step 7: Redesign `QuizPanel.jsx`, `QuizView.jsx`, and `SqlTestPanel.jsx`.
- [ ] Step 8: Run build verification (`npm run build` inside `guidedLearn-frontend`) to ensure zero lint or compilation errors.

---
