# GuidedLearn - End-to-End Technical Documentation

This document describes the current architecture, implementation details, database models, API routing, and frontend flows of the **GuidedLearn** platform.

---

## 1. System Architecture

GuidedLearn is built as a decoupled Client-Server web application:
*   **Backend**: Node.js & Express application connecting to a MongoDB database using Mongoose ODM. Server configuration uses a custom manual parser to read environmental variables from `.env` directly, bypassing package loader issues.
*   **Frontend**: Single Page Application built on React (Vite), structured with standard Tailwind CSS components, material design icons, and custom keyframes loaded from a CDN. Client-side routing is handled by React Router (`HashRouter`). Axios is utilized as the exclusive client-side HTTP request driver.

---

## 2. Directory Structure

```text
GuidedLearn/
├── guidedLearn-backend/
│   ├── config/
│   │   └── db.js                 # MongoDB database connection configuration
│   ├── controllers/
│   │   ├── authController.js     # User registration, login, and roadmap enrollment
│   │   ├── nodeController.js     # Topic Node CRUD operations
│   │   ├── prgressController.js  # User learning progress tracker (mark & get)
│   │   └── roadmapController.js  # Roadmap CRUD & cascade deletions
│   ├── models/
│   │   ├── node.js               # Node Mongoose Schema (with isOptional field)
│   │   ├── roadmap.js            # Roadmap Mongoose Schema
│   │   ├── user.js               # User Mongoose Schema (with enrolledRoadmaps list)
│   │   └── userProgress.js       # UserProgress Mongoose Schema (unique indices)
│   ├── routes/
│   │   ├── authRoutes.js         # Routes under /api/auth
│   │   ├── nodeRoutes.js         # Routes under /api/nodes
│   │   ├── progressRoutes.js     # Routes under /api/progress
│   │   └── roadmapRoutes.js      # Routes under /api/roadmaps
│   ├── app.js                    # Express bootstrapper, CORS, and manual .env parsing
│   └── package.json
│
├── guidedLearn-frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx     # Main workspace: stats, enrolled & discover cards, modals
│   │   │   ├── LandingPage.jsx   # Public landing gateway view
│   │   │   ├── LoginPage.jsx     # Login portal featuring validation warning banners
│   │   │   ├── RegisterPage.jsx  # Signup portal featuring validation warning banners
│   │   │   └── RoadmapView.jsx   # Interactive winding roadmap SVG-linked node canvas
│   │   ├── App.jsx               # Router configs, guard states, and Toast Notification wrapper
│   │   └── main.jsx
│   ├── index.html                # Assets injection, Google Fonts, and Tailwind CDN configurations
│   └── package.json
└── project-doc.md                # This file
```

---

## 3. Database Models & Schema Specifications

The database contains four collections managed via Mongoose schemas:

### A. User Schema (`models/user.js`)
Stores user profiles and their enrolled learning pathway connection IDs.
```javascript
{
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true }, // Stored as plain text (no JWT/security rule)
  enrolledRoadmaps: { type: [String], default: [] } // Custom string IDs of roadmaps (e.g. "frontend-master")
}
```

### B. Roadmap Schema (`models/roadmap.js`)
Stores metadata about learning roadmaps.
```javascript
{
  id: { type: String, required: true }, // Custom unique string identifier
  title: { type: String, required: true, trim: true },
  slug: { type: String },
  description: { type: String },
  category: { type: String, default: 'OTHER' },
  createdAt: { type: Date, default: Date.now } // Dynamically generated default timestamp
}
```

### C. Node Schema (`models/node.js`)
Defines the topics/modules inside a specific roadmap.
```javascript
{
  id: { type: String, required: true }, // Custom unique string identifier (e.g. "node-1")
  roadmapId: { type: String }, // Links back to Roadmap.id
  parentId: { type: String }, // For branching trees (id of parent node)
  title: { type: String, required: true },
  description: { type: String },
  order: { type: Number },
  isOptional: { type: Boolean, default: false } // Sibling branches, "good to have" extras
}
```

### D. UserProgress Schema (`models/userProgress.js`)
Tracks the status of a user's progress on specific nodes.
```javascript
{
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  nodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Node', required: true },
  resourceId: { type: mongoose.Schema.Types.ObjectId, required: true }, // Maps to node's _id to prevent global collisions
  status: { type: String, enum: ['NOT_STARTED', 'IN_PROGRESS', 'DONE'], default: 'NOT_STARTED' }
}
// Unique compound index guarantees user + resource mappings do not duplicate:
userProgressSchema.index({ userId: 1, resourceId: 1 }, { unique: true });
```

---

## 4. API Endpoints Reference

### Authentication Routing (`/api/auth`)
*   `POST /register`: Registers a new user with validation checks.
*   `POST /login`: Validates credentials (plain-text passwords) and returns matching user object.
*   `POST /enroll`: Enrolls user in a roadmap (appends `roadmapId` to `user.enrolledRoadmaps`).
*   `POST /unenroll`: Unenrolls user from a roadmap (removes `roadmapId` from `user.enrolledRoadmaps`, leaving the roadmap itself untouched in the backend database).

### Roadmaps Routing (`/api/roadmaps`)
*   `GET /`: Fetches all roadmaps sorted by creation date.
*   `GET /:id`: Fetches a single roadmap by its custom string `id`.
*   `POST /`: Creates a new roadmap.
*   `DELETE /:id`: Deletes a roadmap and runs a cascade query to delete all associated topic nodes.

### Nodes Routing (`/api/nodes`)
*   `GET /`: Fetches all nodes (supports `?roadmapId=...` query param filtering).
*   `POST /`: Creates a node.

### Progress Routing (`/api/progress`)
*   `GET /user/:userId`: Fetches all progress document entries for a user.
*   `POST /mark`: Upserts learning status (`NOT_STARTED`, `IN_PROGRESS`, `DONE`) for a node.

---

## 5. Frontend Pages & Workflows

### A. App Router (`App.jsx`)
*   **Session Persistence**: Retrieves `guidedlearn_user` from `localStorage` at startup.
*   **Routing Guards**: Redirects unauthenticated requests to `/login`, and redirects authenticated requests trying to reach `/login` or `/register` to `/dashboard`.
*   **Global Toast System**: Floating banner portal managing success, info, and error notifications with an auto-dismiss timer.

### B. Dashboard (`Dashboard.jsx`)
*   **Real Progress Calculation**: Compiles roadmap completion rates by comparing user progress counts against the total nodes corresponding to each `roadmapId`.
*   **Your Enrolled Roadmaps**: Renders active pathways enrolled by the user. Clicking cards navigates to the roadmap. Clicking the delete icon prompts the *Unenroll Confirmation Modal* to remove the pathway link.
*   **Discover Pathways**: Lists global roadmaps that the user is not yet enrolled in, prompting them with a green **Enroll Pathway** button.
*   **Stats Section**: Computes dynamic summaries including total available roadmaps, total topics completed, and learning streaks.
*   **Seeding Gateway**: Provides a single button to seed a premium 7-Node Frontend Roadmap (with optional branches like Tailwind CSS and TypeScript) and automatically enrolls the current user.
*   **Logout and Unenroll Popups**: Blurred-glass backdrop confirmation overlays preventing accidental actions.

### C. Winding Roadmap Visualizer (`RoadmapView.jsx`)
*   **Scrollable Canvas Grid**: Positions nodes inside an interactive `820px` width canvas using absolute top/left styles.
*   **Winding Pathway Layout**: Required core nodes alternate horizontally (`left` and `right`) down the screen creating an organic serpentine pathway.
*   **Cubic Bezier Connection Curves**: Draws connection paths using SVG curves (`d="M ... C ..."`). Completed routes are layered with an SVG `<feGaussianBlur>` glow filter to emit a modern neon-teal color.
*   **Branching Extras**: Optional nodes align to the outer margin (far-left/far-right) and connect to their parent steps with dashed quadratic Bezier curve arcs (`d="M ... Q ..."`).
*   **Details Drawer**: Sliding side drawer displaying descriptions, mock resources (documents, videos), and a button to toggle completion status.

---

## 6. Integration Test Suite (`scratch/test-features.js`)

A self-contained Node test script is implemented to validate backend routing. Running `node scratch/test-features.js` executes the following checks:
1.  **User Registration**: Creates a user document in MongoDB.
2.  **User Login**: Validates password match.
3.  **Roadmap Creation**: Saves a roadmap.
4.  **Fetch All Roadmaps**: Verifies JSON array returns.
5.  **Fetch Roadmap by ID**: Checks identifier matching.
6.  **Create Node**: Saves a node document linked to the roadmap.
7.  **Fetch Nodes**: Filters nodes by `roadmapId`.
8.  **Mark Progress**: Updates learning status.
9.  **Fetch Progress**: Retreives user's learning status array.
10. **Enrollment Verification**: Successfully subscribes the user to the roadmap.
11. **Unenrollment Verification**: Unsubscribes the user without deleting the global roadmap.
