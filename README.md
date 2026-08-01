# GuidedLearn

**GuidedLearn** is a modern, interactive learning platform designed to visualize, track, and master educational pathways. It features dynamic winding roadmap visualizations, interactive topic nodes, progress tracking, quiz assessments, and code evaluation capabilities.

---

## 🏗️ System Architecture & Overview

GuidedLearn follows a modern, decoupled **Client-Server Architecture** designed for scalability and user experience:

```mermaid
graph TD
    Client[React + Vite Frontend\n:5173] -->|Axios REST / JWT| API[Node.js + Express Backend\n:5000]
    API -->|Mongoose ODM| DB[(MongoDB Database\n:27017)]
    API -->|HTTP REST| Eval[Evaluation Service / Quiz Engine]
```

### 1. Frontend Layer (`guidedLearn-frontend`)
* **Core Framework**: React 18 powered by Vite for instant HMR and optimized builds.
* **Styling & Aesthetics**: Modern UI with custom glassmorphism effects, rich color tokens, CSS keyframe animations, responsive grid layouts, and Lucide React iconography.
* **Routing & State**: React Router (`HashRouter`/`BrowserRouter`) managing public/protected views, session state, and global toast notifications.
* **HTTP Client**: Interceptor-enabled Axios instance attached with JWT authentication headers and automatic base URL configuration.

### 2. Backend API Layer (`guidedLearn-backend`)
* **Runtime & Framework**: Node.js with Express.js REST API modules.
* **Database & ODM**: MongoDB with Mongoose object modeling for schema validation, indexing, pre-save hooks (e.g. bcrypt password hashing), and populate relationships.
* **Authentication**: JWT (JSON Web Token) bearer authentication with `bcryptjs` for secure password hashing.
* **Middleware Pipeline**: Configured CORS middleware, body parsers, JWT validation, and global central error handling.

### 3. Evaluation Service Layer (`guidedLearn-evaluationservice`)
* Microservice module dedicated to automated code evaluation, test execution, and quiz assessments.

---

## 📁 Repository Directory Structure

```text
GuidedLearn/
├── guidedLearn-backend/                # Node.js & Express REST API Server
│   ├── config/
│   │   └── db.js                       # MongoDB connection driver
│   ├── controllers/
│   │   ├── authController.js           # Auth & roadmap enrollment logic
│   │   ├── nodeController.js           # Topic node CRUD operations
│   │   ├── progressController.js       # User learning progress tracker
│   │   └── roadmapController.js        # Roadmap CRUD & cascade operations
│   ├── middleware/
│   │   └── authMiddleware.js           # JWT authentication & token generation
│   ├── models/
│   │   ├── node.js                     # Topic Node Mongoose schema
│   │   ├── roadmap.js                  # Roadmap Mongoose schema
│   │   ├── user.js                     # User Mongoose schema (bcrypt pre-save)
│   │   └── userProgress.js             # Progress Mongoose schema (unique indices)
│   ├── routes/
│   │   ├── authRoutes.js               # /api/auth endpoints
│   │   ├── nodeRoutes.js               # /api/nodes endpoints
│   │   ├── progressRoutes.js           # /api/progress endpoints
│   │   └── roadmapRoutes.js            # /api/roadmaps endpoints
│   ├── app.js                          # Express app bootstrapper
│   └── package.json
│
├── guidedLearn-frontend/               # React + Vite Single-Page Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx           # Main user workspace & stats
│   │   │   ├── LandingPage.jsx         # Public landing page
│   │   │   ├── LoginPage.jsx           # Authentication portal
│   │   │   ├── RegisterPage.jsx        # Signup portal
│   │   │   └── RoadmapView.jsx         # Interactive winding roadmap SVG canvas
│   │   ├── config/
│   │   │   └── api.js                  # Axios client configuration & interceptors
│   │   ├── App.jsx                     # Router config & protected guard states
│   │   └── main.jsx
│   └── package.json
│
├── guidedLearn-evaluationservice/      # Quiz & code evaluation microservice
└── README.md                           # Project Documentation
```

---

## 💾 Database Schemas

* **User Schema**: `username`, `email`, `password` (bcrypt hashed), `enrolledRoadmaps` array.
* **Roadmap Schema**: `id` (unique string key), `title`, `slug`, `description`, `category`.
* **Node Schema**: `id` (unique node key), `roadmapId`, `parentId`, `title`, `description`, `order`, `isOptional`.
* **UserProgress Schema**: `userId`, `nodeId`, `resourceId`, `status` (`NOT_STARTED`, `IN_PROGRESS`, `DONE`) with compound unique index on `{ userId, resourceId }`.

---

## 🔌 API Endpoints Reference

| Prefix | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **/api/auth** | `POST` | `/register` | Register new user account |
| | `POST` | `/login` | Authenticate user & receive JWT token |
| | `POST` | `/enroll` | Enroll user in a roadmap |
| | `POST` | `/unenroll` | Unenroll user from a roadmap |
| **/api/roadmaps** | `GET` | `/` | Fetch all roadmaps |
| | `GET` | `/:id` | Fetch specific roadmap by ID |
| | `POST` | `/` | Create a new roadmap |
| | `DELETE` | `/:id` | Cascade delete roadmap & associated nodes |
| **/api/nodes** | `GET` | `/` | Fetch nodes (supports `?roadmapId=` filter) |
| | `POST` | `/` | Create topic node |
| **/api/progress** | `GET` | `/user/:userId` | Fetch learning progress for user |
| | `POST` | `/mark` | Upsert completion status (`DONE`, etc.) |

---

## 🚀 Quick Start Guide

### Prerequisites
* **Node.js** (v18+ recommended)
* **MongoDB** running locally on `mongodb://localhost:27017` or MongoDB Atlas connection string.

### 1. Start Backend Server
```bash
cd guidedLearn-backend
npm install
npm start
```
*Backend runs on `http://localhost:5000`.*

### 2. Start Frontend App
```bash
cd guidedLearn-frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`.*
