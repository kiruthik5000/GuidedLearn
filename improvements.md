# Frontend Code & UX Analysis - GuidedLearn Improvements

## 1. Bugs & Security Issues
- **XSS Vulnerability in RoadmapView.jsx**: The `renderMarkdown` function uses simple Regex replacements and injects the result via `dangerouslySetInnerHTML`. This is highly vulnerable to Cross-Site Scripting (XSS). *Fix:* Use a robust library like `DOMPurify` to sanitize the HTML before rendering, or replace it entirely with `react-markdown`.
- **LocalStorage Parsing Crash (App.jsx)**: `JSON.parse(localStorage.getItem("guidedlearn_user"))` is not wrapped in a `try/catch` block. If the local storage contains malformed JSON, the entire application will crash on load.
- **Redundant Navigation (LoginPage.jsx)**: `handleLoginSuccess` in App.jsx updates the user state, which automatically triggers a React Router `<Navigate />` to `/dashboard`. However, LoginPage also calls `navigate("/dashboard")` right after, leading to race conditions or duplicate navigation entries in history.

## 2. UI/UX & Responsiveness Issues
- **Mobile Responsiveness Broken in RoadmapView.jsx**: The roadmap canvas uses hardcoded absolute X and Y coordinates (e.g., `xMain = 220 or 480`). This completely breaks on smaller screens, forcing horizontal scrolling or clipping elements. *Fix:* Switch to a CSS Grid/Flexbox layout, or dynamically calculate node positions based on container width and viewport size.
- **Loading State Flickering (RoadmapView.jsx)**: Clicking "Mark as Complete" triggers a full `fetchRoadmapAndNodes` request which sets `loading=true` and wipes the canvas, causing a jarring UI flicker. *Fix:* Implement Optimistic UI updates. Update the node's status locally immediately, and only revert if the API call fails.
- **Activity Heatmap is Random (Dashboard.jsx)**: The daily activity heatmap re-generates random colors on every render using `Math.random()`. This causes flashing when the user interacts with the page or when state changes. *Fix:* Mock the data consistently or fetch actual activity data.
- **Blank Loading Screens**: Instead of skeleton loaders, the app shows basic text like "Loading roadmaps...". *Fix:* Implement skeleton placeholders for `Dashboard` and `RoadmapView` cards to improve perceived performance.

## 3. Performance & Optimization
- **O(N*M) Computations in Render (Dashboard.jsx)**: `roadmaps.map()` calls `nodes.filter()` and `userProgress.find()` inside the render cycle. As the number of nodes or roadmaps grows, this will cause significant render blocking. *Fix:* Move this logic into a `useMemo` hook to pre-calculate roadmap progress percentages.
- **Prop Drilling (App.jsx)**: Functions like `showToast` and `user` state are drilled down through multiple layers of components. *Fix:* Create a React Context for Authentication and Toast Notifications to keep components clean.
- **Over-fetching API Calls**: The `fetchRoadmaps` function in Dashboard fetches all roadmaps, nodes, and progress at once without pagination or selective loading.

## 4. Error Handling & Edge Cases
- **Hardcoded API URLs**: Everywhere in the app, the API base URL is hardcoded as `http://localhost:5000`. *Fix:* Replace this with `import.meta.env.VITE_API_BASE_URL` (if using Vite) or `process.env.REACT_APP_API_URL` to support dynamic environments.
- **Generic Error Toasts (QuizPanel / SqlTestPanel)**: In `catch` blocks, the toast falls back to "Failed to submit quiz", swallowing useful error context from the backend (`err.response?.data?.message`). *Fix:* Use the actual error payload when displaying error toasts.
- **Lack of Theme System Preference**: `ThemeSwitcher` defaults to "dark" if localStorage is empty. It should check `window.matchMedia('(prefers-color-scheme: dark)').matches` to respect OS preferences on first load.
- **Missing Broadcast Channel Fallback (QuizView / RoadmapView)**: Using `BroadcastChannel` to refresh the parent tab is modern but might fail in private browsing modes or restricted browsers. *Fix:* Add a fallback using `localStorage` events (`window.addEventListener('storage', ...)`) to sync progress across tabs.

## 5. Feature & State Management Enhancements
- **SQL Editor UX**: `SqlTestPanel.jsx` uses a basic `<textarea>` for code input, lacking syntax highlighting, indentation support, and line numbers. *Fix:* Integrate a lightweight editor like `react-simple-code-editor` or Monaco Editor for better DX.
- **State Reset on Modal Close**: When the unenroll or seed modals are toggled in `Dashboard.jsx`, there are no cleanup steps for temporary states if the user clicks out/escapes.
- **Quiz Retry State**: The retry logic in `QuizPanel.jsx` and `SqlTestPanel.jsx` resets the state completely but doesn't preserve a history of previous attempts, even though `bestScore` is conceptually supported on the node.
