# Talkisam ERP — Employee & Task Management System

An enterprise-grade Employee & Task Management System built with **React + TypeScript + Vite + Tailwind CSS** on the client and **Node.js + Express 5 + TypeScript + MongoDB (Mongoose)** on the server, using **Firebase Auth** for identity and MongoDB for role-based access control (RBAC) and application data.

---

## Prerequisites

- **Node.js** v22+ (tested on v24.11.1) and **npm** v10+
- **MongoDB Atlas** cluster (or local MongoDB instance)
- **Firebase Project** with Email/Password authentication enabled and a Service Account key

---

## Setup

### 1. Firebase & MongoDB Atlas

1. In the [Firebase Console](https://console.firebase.google.com/):
   - Create a project and enable **Authentication → Sign-in method → Email/Password**.
   - Register a **Web App** to obtain `apiKey`, `authDomain`, `projectId`, and `appId` for `client/.env`.
   - Generate a **Service Account** private key under **Project Settings → Service Accounts** (`project_id`, `client_email`, `private_key`) for `server/.env`.
2. In **MongoDB Atlas** (or local MongoDB):
   - Create a database user and obtain the `MONGODB_URI` connection string.

### 2. Environment Variables

Copy the example files and fill in your credentials:

- **Server** (`server/.env`, see `server/.env.example`):
  - `PORT` (default `5000`)
  - `NODE_ENV` (`development` | `production` | `test`)
  - `MONGODB_URI`
  - `CLIENT_ORIGIN` (e.g. `http://localhost:5173`)
  - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
  - `FIREBASE_WEB_API_KEY` (optional; used by `npm run token` dev helper)
  - `SEED_SUPERADMIN_EMAIL`, `SEED_SUPERADMIN_PASSWORD`, `SEED_SUPERADMIN_NAME` (used by `npm run seed:superadmin`)

- **Client** (`client/.env`, see `client/.env.example`):
  - `VITE_API_URL` (default `/api`, proxied to `http://localhost:5000` in dev)
  - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`

### 3. Install, Seed & Run

```bash
# Install dependencies in root, server, and client
npm run install:all

# Seed the initial Super Admin (idempotent)
npm --prefix server run seed:superadmin

# Run both server and client concurrently in development
npm run dev
```

Useful scripts:
- `npm --prefix server run typecheck` / `npm --prefix server run build`
- `npm --prefix client run typecheck` / `npm --prefix client run build`
- `npm --prefix server run token -- <email> <password>` — dev-only helper to mint a Firebase ID token for `curl` testing

---

## Folder Overview

```text
├── package.json                 # Root scripts (dev via concurrently, install:all)
├── CLAUDE.md                    # Architecture, schema, and API contract
├── server/
│   └── src/
│       ├── config/              # Zod env validation, MongoDB connection, Firebase Admin
│       ├── middleware/          # authenticate, authorize, validate, rateLimit, errorHandler
│       ├── models/              # User, Task, TaskActivity Mongoose schemas & indexes
│       ├── validators/          # Strict Zod schemas for params, queries, and bodies
│       ├── services/            # User, Task, Activity, and Dashboard business logic
│       ├── controllers/         # Express 5 route handlers
│       ├── routes/              # /health, /auth, /admins, /employees, /tasks, /dashboard
│       ├── scripts/             # seedSuperAdmin.ts, getIdToken.ts
│       ├── utils/               # ApiError, pagination, escapeRegex
│       ├── app.ts               # Express app wiring
│       └── index.ts             # DB connect + HTTP listen
└── client/
    └── src/
        ├── components/          # ui/ primitives & common/ shared components
        ├── contexts/            # ThemeContext, ToastContext, AuthContext
        ├── layouts/             # AppLayout, Sidebar, Header
        ├── routes/              # Lazy-loaded routes, ProtectedRoute, RoleRoute
        ├── features/            # auth, dashboard, users, tasks, profile
        ├── pages/               # ForbiddenPage, NotFoundPage
        ├── services/            # Firebase client init & Axios instance
        ├── hooks/               # useDebounce, useFetch
        ├── types/               # Shared TypeScript contracts
        └── utils/               # cn, date helpers
```

---

## API Summary

All routes are mounted under `/api`. Standard responses follow `{ data, meta? }` on success and `{ error: { code, message, details? } }` on failure.

| Method & Path | Roles | Purpose |
| --- | --- | --- |
| `GET /health` | Public | Health check |
| `GET /auth/me` | Any authenticated | Current user profile (employees include `manager`) |
| `POST /admins` | Super Admin | Create an Admin (rate-limited) |
| `GET /admins` | Super Admin | Paginated, searchable admin list |
| `PATCH /admins/:id` | Super Admin | Update admin details |
| `PATCH /admins/:id/status` | Super Admin | Activate/deactivate admin (cannot target self) |
| `POST /employees` | Admin | Create an employee on own team (rate-limited) |
| `GET /employees` | Super Admin, Admin | Scoped employee list (SA sees all with `manager`) |
| `GET /employees/options` | Admin | Active own-team employees (`[{ id, name }]`) |
| `PATCH /employees/:id` | Admin (own team) | Update employee details |
| `PATCH /employees/:id/status` | Admin (own team) | Activate/deactivate employee |
| `GET /tasks` | All (scoped) | Filtered, sorted, paginated task list |
| `GET /tasks/summary` | All (scoped) | Counts: `total`, `pending`, `inProgress`, `completed`, `overdue` |
| `POST /tasks` | Admin | Create and assign a task to an active own-team employee |
| `GET /tasks/:id` | All (scoped) | Task details |
| `PATCH /tasks/:id` | Admin (own) | Update task fields & record activity diffs |
| `PATCH /tasks/:id/status` | Admin (own), Employee (assigned) | Update status & record `status_changed` |
| `DELETE /tasks/:id` | Admin (own) | Delete task and cascade-delete its activities |
| `GET /tasks/:id/activity` | All (scoped) | Chronological task activity & comments |
| `POST /tasks/:id/comments` | Admin (own), Employee (assigned) | Add a comment |
| `GET /dashboard` | Super Admin, Admin | Scoped aggregate stats & 10 recent activity items |

---

## Auth & RBAC Model

- **Authentication**: Firebase Auth issues ID tokens; `authenticate` verifies the Bearer token via `firebase-admin` and looks up the user in MongoDB by `firebaseUid`.
- **Authorization**: Roles (`superAdmin`, `admin`, `employee`) and `isActive` live exclusively in MongoDB. `req.body` never supplies `role`, `managerId`, or `createdBy`.
- **Scoping**:
  - **Super Admin**: Global visibility on dashboards, employees, and tasks (read-only on employees and tasks); full CRUD on Admins.
  - **Admin**: Full management over their own team's employees (`managerId === admin.id`) and tasks (`createdBy === admin.id`).
  - **Employee**: Views and updates status/comments only on tasks assigned to them (`assignedTo === employee.id`).
- **Error semantics**: Wrong role returns `403 FORBIDDEN`; deactivated accounts return `403 ACCOUNT_DEACTIVATED`; out-of-scope resources return `404 NOT_FOUND` to prevent existence leakage.

---

## Key Decisions & Trade-offs

- **Admin deactivation does not cascade**: Deactivating an Admin immediately locks that Admin out (`isActive: false` + Firebase token revocation), while leaving their employees active so tasks and team history remain intact until reassigned or deactivated individually.
- **Temporary password flow**: Admins and Employees are provisioned directly by Super Admin / Admin with an initial password (no self-registration or email-invite dependency), keeping onboarding self-contained.
- **Super Admin read-only on employees and tasks**: Super Admin oversees the organization globally without mutating team-level tasks or employees, keeping `createdBy` and `managerId` ownership unambiguous.
- **Due dates as end of local day**: The client converts `<input type="date">` selections to the end of the user's local day (`23:59:59.999` as ISO) so tasks due "today" are not prematurely flagged overdue during the workday. `isOverdue` is always computed (`status !== 'completed' && dueDate < now`), never stored.

---

## Known Limitations

- No automated password-reset email flow in the UI (accounts use admin-provisioned passwords).
- No file attachments or real-time WebSocket push on task comments (manual refresh or mutation-triggered refetch).
- Rate limiting uses in-memory `express-rate-limit` storage (suitable for single-instance deployment; swap to a Redis store for multi-instance horizontal scaling).
