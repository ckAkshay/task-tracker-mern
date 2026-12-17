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

> TODO: add 3-4 screenshots here (register/login screen, dashboard with tasks + stats, filtering in action) and/or a short screen recording link, after running the app locally with `npm run dev` in both `backend/` and `frontend/`.

## Known Limitations

- No password reset / email verification flow (out of scope for this assessment).
- No pagination on the task list; fine for personal use, would need `limit`/`skip` or cursor pagination at larger scale.
- No automated frontend tests (React Testing Library) — the backend API is covered by Jest/Supertest, but the UI was verified manually and via `curl` against a live server during development.
- JWTs are not revocable before expiry (no server-side blacklist); acceptable for this scope, not production-grade session management.

## AI Development Experience

This project's requirements call for documenting the use of the **Code0** VS Code extension during development, with 3-5 specific tasks, what was independently verified, and the outcome.

> TODO (to be completed by the candidate before submission): install the Code0 extension (https://marketplace.visualstudio.com/items?itemName=frigga.code0) in VS Code, use it on a few real tasks in this codebase (e.g. extending a Mongoose model, adding a new API route, writing/fixing a test, refactoring a React component), and fill in the table below based on that actual usage.
>
> | # | Task | How Code0 helped | What I independently verified | Outcome |
> |---|------|-------------------|-------------------------------|---------|
> | 1 |      |                    |                                 |         |
> | 2 |      |                    |                                 |         |
> | 3 |      |                    |                                 |         |

This README and the application code were developed with the assistance of **Claude Code** (an AI coding assistant), under the candidate's direction and review: every file was read and understood, the backend was exercised end-to-end with live HTTP requests (registration, login, auth guards, task CRUD, filtering, and stats) against a running MongoDB instance before being considered complete, and the full Jest/Supertest suite (18 tests) was run and passed. The Code0-specific section above still needs to be completed by actually using that extension, as the assessment requires.
