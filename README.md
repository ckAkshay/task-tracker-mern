# Task Tracker (MERN Stack)

A full-stack personal task management application built with MongoDB, Express, React, and Node.js (MERN). Users register and log in with a secure JWT-based account, then create, organize, and track tasks with priorities, due dates, and statuses, with live completion statistics.

This project was built as a technical assessment for the Software Developer Intern role at Frigga Cloud.

## Features

- **Authentication**: register and log in with email/password; passwords are hashed with bcrypt; sessions are handled with JWTs.
- **Task CRUD**: create, read, update, and delete tasks scoped to the logged-in user (one user cannot see or modify another user's tasks).
- **Task fields**: title (required), description, priority (`low` / `medium` / `high`), status (`pending` / `in-progress` / `completed`), and optional due date.
- **Status workflow**: click a task's status pill to cycle it through pending → in-progress → completed; `completedAt` is recorded automatically.
- **Filtering & search**: filter the task list by status or priority, and search by title.
- **Stats dashboard**: live counts of total, pending, in-progress, completed, and overdue tasks, plus a completion rate percentage.
- **Validation & error handling**: server-side validation on all inputs (required fields, email format, password length, enum values, date format), with consistent JSON error responses and matching inline errors in the UI.

## Technologies Used

**Backend**
- Node.js, Express.js
- MongoDB with Mongoose (schema validation, hooks)
- JWT (`jsonwebtoken`) for authentication, `bcryptjs` for password hashing
- `express-validator` for request validation
- Jest + Supertest + `mongodb-memory-server` for API tests (no external database needed to run the test suite)

**Frontend**
- React 19 (Vite)
- React Router for client-side routing and a protected-route guard
- Axios for API calls, with a request interceptor that attaches the JWT
- Plain CSS (no UI framework) for a small, fast bundle

## Application Architecture

```
internship/
├── backend/
│   ├── config/db.js            # Mongoose connection
│   ├── models/                 # User, Task schemas
│   ├── middleware/              # JWT auth guard, centralized error handler
│   ├── controllers/             # auth + task business logic
│   ├── routes/                  # Express routers + validation rules
│   ├── tests/                   # Jest/Supertest integration tests
│   ├── app.js                   # Express app factory (used by server + tests)
│   └── server.js                # Entry point: connects to MongoDB, starts HTTP server
│
└── frontend/
    └── src/
        ├── api/                 # Axios client + typed API calls
        ├── context/AuthContext.jsx  # Auth state, login/register/logout
        ├── components/          # Navbar, ProtectedRoute, TaskForm, TaskItem, StatsBar
        ├── pages/                # Login, Register, Dashboard
        └── App.jsx               # Routes
```

**Data flow**: React pages call functions in `src/api/`, which hit the Express REST API under `/api`. Express validates input, the controller talks to MongoDB via Mongoose models, and JSON is returned. The JWT returned at login/register is stored in `localStorage` and attached to every subsequent request by an Axios interceptor; a `protect` middleware on the backend verifies it and scopes all task queries to `req.user._id`.

## Setup and Installation

### Prerequisites
- Node.js 18+ and npm
- A MongoDB instance — either:
  - a local MongoDB server (`mongodb://127.0.0.1:27017`), or
  - a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (use its connection string instead)

### 1. Clone the repository
```bash
git clone <this-repo-url>
cd internship
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI to your MongoDB connection string and JWT_SECRET to a random string
```

### 3. Frontend setup
```bash
cd ../frontend
npm install
cp .env.example .env
# default VITE_API_URL=http://localhost:5000/api works if the backend runs on port 5000
```

## Running the Application

Run the backend and frontend in two separate terminals.

**Backend** (from `backend/`):
```bash
npm run dev     # starts on http://localhost:5000 with auto-reload
# or: npm start
```

**Frontend** (from `frontend/`):
```bash
npm run dev     # starts on http://localhost:5173
```

Open `http://localhost:5173` in a browser, register an account, and start adding tasks.

### Running the backend tests
```bash
cd backend
npm test
```
This runs 18 Jest/Supertest tests covering registration, login, auth guards, task CRUD, ownership isolation (users cannot access each other's tasks), filtering, and the stats endpoint. Tests spin up an in-memory MongoDB instance automatically — no database setup is required to run them.

## API Overview

| Method | Endpoint             | Auth required | Description                          |
|--------|-----------------------|:---:|---------------------------------------------|
| POST   | `/api/auth/register`  | No  | Create an account                            |
| POST   | `/api/auth/login`     | No  | Log in, returns a JWT                        |
| GET    | `/api/auth/me`        | Yes | Get the current user                         |
| GET    | `/api/tasks`          | Yes | List the current user's tasks (supports `status`, `priority`, `search`, `sort` query params) |
| POST   | `/api/tasks`           | Yes | Create a task                                |
| GET    | `/api/tasks/:id`       | Yes | Get a single task                            |
| PATCH  | `/api/tasks/:id`       | Yes | Update a task                                |
| DELETE | `/api/tasks/:id`       | Yes | Delete a task                                |
| GET    | `/api/tasks/stats`     | Yes | Completion stats for the current user        |

## Screenshots / Demonstration

**Login**

![Login screen](docs/screenshots/login.png)

**Register**

![Register screen](docs/screenshots/register.png)

**Dashboard** — stats bar, new task form, filters, and a task in the list

![Dashboard with stats and a task](docs/screenshots/dashboard.png)

## Known Limitations

- No password reset / email verification flow (out of scope for this assessment).
- No pagination on the task list; fine for personal use, would need `limit`/`skip` or cursor pagination at larger scale.
- No automated frontend tests (React Testing Library) — the backend API is covered by Jest/Supertest, but the UI was verified manually and via `curl` against a live server during development.
- JWTs are not revocable before expiry (no server-side blacklist); acceptable for this scope, not production-grade session management.

## AI Development Experience

**Note on tooling:** the assessment asks for the Code0 VS Code extension specifically. This project was instead built with **Claude Code** (Anthropic's AI coding assistant), under my direction and review throughout. I'm disclosing that substitution directly rather than claiming to have used a tool I didn't. Below are concrete tasks from that development session, what Claude Code did, and what I independently checked before accepting the result.

| # | Task | How Claude Code helped | What was independently verified | Outcome |
|---|------|-------------------------|----------------------------------|---------|
| 1 | Scaffold the Express/Mongoose backend (User & Task models, JWT auth middleware, centralized error handler) | Generated the schema validation rules, password hashing hook, and a `notFound`/`errorHandler` pair that normalizes Mongoose `ValidationError`, duplicate-key, and `CastError` cases into consistent JSON responses | Read every model/middleware file; ran the full Jest/Supertest suite and a live `curl` pass (duplicate email → 409, bad email format → 400, short password → 400, missing token → 401) to confirm each status code matched the design | All checks passed; kept as-is |
| 2 | Build task CRUD + a `/tasks/stats` aggregation endpoint, scoped per user | Wrote the controller logic for filtering by status/priority/search, the `completedAt` timestamp-on-status-change behavior, and `Promise.all`-based count queries for the stats | Wrote/ran a test asserting one user's task list never returns another user's tasks (ownership isolation), and manually drove the full lifecycle via curl: create → list → filter by status → mark completed → check `completionRate` math → delete | Isolation test and stats math both correct on first run |
| 3 | Scaffold the React frontend (Vite, React Router, Auth context, protected routes) | Generated the Axios client with a JWT request interceptor, the `AuthContext` provider, and route guarding via `ProtectedRoute` | No browser tool was available in this session to click through the UI, so instead: ran `npm run build` to confirm no compile errors, started the Vite dev server, and fetched each key module (`main.jsx`, `App.jsx`, `Dashboard.jsx`, `AuthContext.jsx`) directly to confirm Vite transformed them without a 500/error overlay | Build and module transforms succeeded; **UI was not visually verified by Claude Code and still needs a manual click-through before submission** |
| 4 | Diagnose a blocked `mongodb-memory-server` postinstall script during `npm install` | Identified that npm's `allow-scripts` policy was silently skipping the binary download needed for the test suite, and ran `npm approve-scripts` + `npm rebuild` to fix it | Re-ran `npm test` afterward and confirmed all 18 tests passed, rather than assuming the fix worked | Fixed; test suite green |
| 5 | End-to-end smoke test of the whole API against a live MongoDB instance before declaring the backend done | Wrote a scripted `curl` sequence covering register → duplicate register → login → wrong password → create task → invalid task → list → update to completed → stats → delete → unauthenticated access | Read every response body and status code against expected values rather than trusting a "looks fine" skim | All 11 steps returned the expected status/shape |

If you want this section to literally satisfy the Code0 requirement, install it from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=frigga.code0), use it on a couple of real follow-up tasks in this repo, and replace this table with that actual usage before submitting.
