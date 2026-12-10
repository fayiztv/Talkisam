# CLAUDE.md: ERP Employee & Task Management System

Stack: client = React + TS + Vite + Tailwind 3.4 + React Router + Axios + React Hook Form + Zod 3 + Lucide.
server = Node + Express 5 + TS + MongoDB/Mongoose. Auth = Firebase Auth (client) + firebase-admin (server).
Two independent packages: client/ and server/. No workspaces.

## Working rules (apply to every task)
1. Inspect the existing codebase before changing anything; read related files first.
2. Do not rewrite working code unnecessarily; do not duplicate components or logic, reuse them.
3. Proper TypeScript. Avoid `any` unless unavoidable (comment why).
4. Small, reusable components; consistent naming (PascalCase components, camelCase functions, kebab-free file names matching the export).
5. Handle errors properly (try/catch at boundaries, user-visible error states, centralized API errors).
6. No placeholder or half-finished implementations (except where a prompt explicitly asks for a stub). No mock data in the app.
7. Frontend and backend API contracts must match this file exactly. If you must deviate, update this file.
8. Verify imports and dependencies. Add no dependency that is not needed; say why if you add one.
9. Test each module (typecheck, build, and run the Validation steps) before declaring done.
10. Never trust role, managerId or createdBy from a request body. Authorization lives in backend middleware and services.
11. UI uses semantic color tokens only (bg-bg, bg-surface, text-text, text-muted, border-border, accent...). Never bg-white, text-gray-*, bg-black or hex colors in components.
12. Do not commit secrets. Update .env.example when you add a variable.

## Contract
- Base path /api. Success: { data, meta? }. Error: { error: { code, message, details? } }.
- Error codes: VALIDATION_ERROR(400) UNAUTHORIZED(401) ACCOUNT_DEACTIVATED(403) FORBIDDEN(403) NOT_FOUND(404) CONFLICT(409) RATE_LIMITED(429) INTERNAL(500).
- List query: page (default 1), limit (default 10, max 50). meta = { page, limit, total, totalPages }.
- JSON ids are strings named `id`; no __v; firebaseUid is never returned. Dates are ISO strings.
- Roles: superAdmin | admin | employee. Priority: low | medium | high | urgent. Status: pending | in_progress | completed.
- Activity types: created | assigned | status_changed | priority_changed | deadline_changed | details_updated | comment_added.
- Overdue = status != completed AND dueDate < now. Computed, never stored. Task JSON includes `isOverdue`.
- Due dates: the client sends the END of the chosen local day as an ISO string.
- Out-of-scope resources return 404, wrong role returns 403.
- Ownership: employee.managerId = owning admin id; task.createdBy = owning admin id; assignee must be an active employee whose managerId == createdBy.
- Super Admin is read-only on employees and tasks.

## Env vars
server: PORT, NODE_ENV, MONGODB_URI, CLIENT_ORIGIN, FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, FIREBASE_WEB_API_KEY (dev token helper), SEED_SUPERADMIN_EMAIL, SEED_SUPERADMIN_PASSWORD, SEED_SUPERADMIN_NAME
client: VITE_API_URL (default /api, dev proxy to server), VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID

## Route order gotchas
Register /tasks/summary and /employees/options BEFORE /:id routes. Express 5: req.query is read-only; validated data goes on req.validated.

# CLAUDE.md part 2: Reference (schemas, permissions, API, frontend routes)

## MongoDB schemas
User (users)
  firebaseUid string, unique. The ONLY link to Firebase.
  email string, unique, lowercase, trimmed
  name string, required
  role 'superAdmin' | 'admin' | 'employee'
  managerId ObjectId|null (ref User). Set for employees (their owning admin); null for admin and superAdmin.
  department string (default ''), phone string?, isActive boolean (default true)
  createdBy ObjectId|null (ref User; null for the seeded super admin), timestamps
  Indexes: {firebaseUid:1} unique; {email:1} unique; {role:1,isActive:1,createdAt:-1}; {managerId:1,isActive:1,createdAt:-1}
  Invariant: role==='employee' <=> managerId points to an admin.

Task (tasks)
  title string 3-120 required; description string 0-2000
  assignedTo ObjectId ref User (an employee); createdBy ObjectId ref User (the owning admin)
  priority low|medium|high|urgent (default medium); status pending|in_progress|completed (default pending)
  dueDate Date required (end of the user's local day, sent as ISO); completedAt Date|null; timestamps
  Indexes: {createdBy:1,status:1,dueDate:1}; {assignedTo:1,status:1,dueDate:1}; {status:1,dueDate:1}; {createdAt:-1}
  JSON adds isOverdue (computed).

TaskActivity (taskactivities)
  taskId ObjectId ref Task; managerId ObjectId (owning admin, denormalized); actorId ObjectId ref User
  type created|assigned|status_changed|priority_changed|deadline_changed|details_updated|comment_added
  from, to string? (display snapshots: enum values, ISO date, or assignee name); message string? (comments, max 1000); createdAt
  Indexes: {taskId:1,createdAt:1}; {managerId:1,createdAt:-1}; {createdAt:-1}

## Permissions (Super Admin / Admin / Employee)
- Global dashboard: SA yes. Team dashboard: Admin yes. Employee: none.
- Create, edit, (de)activate admins: SA only.
- Create employees: Admin only (own team). List employees: SA all, Admin own team. Edit, (de)activate employees: Admin own team only.
- Tasks list/view: SA all (read-only), Admin tasks they created, Employee tasks assigned to them.
- Create, edit, delete tasks: Admin own only.
- Change status: Admin own tasks, Employee own assigned tasks. Comment: same. View activity: all within their scope.
- Everyone can view their own profile.
- Never read role, managerId or createdBy from a request body. Out-of-scope resource = 404. Wrong role = 403.

## API endpoints (all under /api; roles in brackets)
GET /health [public]
GET /auth/me [any authenticated] -> profile, employees include manager {id,name}
POST /admins [SA] {name,email,password,department?,phone?}
GET /admins [SA] ?search&status=active|inactive&page&limit
PATCH /admins/:id [SA] {name?,department?,phone?} strict
PATCH /admins/:id/status [SA] {isActive}; cannot target self
POST /employees [Admin] same body as admins; role and manager forced server-side
GET /employees [SA, Admin] Admin: own team; SA: all, optional managerId, rows include manager {id,name}
GET /employees/options [Admin] -> [{id,name}] active own employees (register before /:id)
PATCH /employees/:id [Admin, own team] {name?,department?,phone?} strict
PATCH /employees/:id/status [Admin, own team] {isActive}
GET /tasks [all, scoped] ?search&status&priority&assignedTo&overdue=true&sort=-createdAt|dueDate|-dueDate&page&limit
GET /tasks/summary [all, scoped] -> {total,pending,inProgress,completed,overdue} (register before /:id)
POST /tasks [Admin] {title,description?,assignedTo,priority?,dueDate}
GET /tasks/:id [all, scoped]
PATCH /tasks/:id [Admin, own] {title?,description?,assignedTo?,priority?,status?,dueDate?} strict
PATCH /tasks/:id/status [Admin own, Employee assigned] {status}
DELETE /tasks/:id [Admin, own] also deletes the task's activities
GET /tasks/:id/activity [all, scoped] ascending, actor {id,name}, includes comments
POST /tasks/:id/comments [Admin own, Employee assigned] {message 1-1000}
GET /dashboard [SA, Admin] -> { scope, stats, recentActivity (10) }
Middleware order on every protected route: authenticate -> authorize -> validate -> controller.

## Frontend routes
/login public (redirect away if signed in)
/ redirect: employee -> /tasks, others -> /dashboard
/dashboard [SA, Admin] DashboardPage
/admins [SA] AdminsPage
/employees [SA, Admin] EmployeesPage (SA read-only)
/tasks [all] TasksEntry: TasksPage for SA and Admin, MyTasksPage for Employee. Task detail panel via ?task=<id>.
/profile [all] ProfilePage
/forbidden, * : 403 and 404 pages
All pages React.lazy. Route guards are UX only; the backend enforces everything.
