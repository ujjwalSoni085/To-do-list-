# Todo List Platform (React + Node + Mongo)

This project is a full‑stack task manager built with a TypeScript React frontend and a TypeScript Node/Express backend connected to MongoDB Atlas. It includes authentication, password recovery, and a complete todo workflow (create, update, toggle, delete) with JWT-protected APIs.

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router, Zustand, React Query, React Hook Form, Zod, Axios.
- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs.
- **Database:** MongoDB Atlas (plus a separate `logs` collection for server errors).
- **Tooling:** TypeScript everywhere, ts-node-dev for backend dev mode, Vite for frontend dev/build.

---

## Prerequisites

1. Node.js **20.19+** (or 22 LTS). Vite 7 requires modern Node features.
2. npm 10+ (bundled with recent Node).
3. A MongoDB Atlas connection string with user/password that has access to your cluster.

Check your versions:

```bash
node -v
npm -v
```

---

## Project Structure

```
backend/   # Express API (TypeScript)
frontend/  # React client (TypeScript + Vite)
```

Each folder has its own `package.json`. Install dependencies and run scripts from the respective directory.

---

## Environment variables

### Backend (`backend/.env`)

Create a file based on `.env.example`:

```
PORT=3000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/todos
JWT_SECRET=super-secret
JWT_EXPIRES_IN=1d
RESET_TOKEN_EXPIRY_MINUTES=30
```

### Frontend (`frontend/.env`)

```
VITE_API_URL=http://localhost:3000/api
```

Use the URL where your backend is running. When you deploy, update this to the deployed API URL.

---

## Installation

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

## Development

In two terminals (or using a process manager):

```bash
# Terminal 1 - backend
cd backend
npm run dev   # starts Express on http://localhost:3000

# Terminal 2 - frontend
cd frontend
npm run dev   # opens Vite dev server (http://localhost:5173 by default)
```

Log in or sign up through the UI. JWT tokens are stored in localStorage via Zustand; React Query handles data fetching and caching.

---

## Production Build

```bash
# Backend type-check & build
cd backend
npm run lint   # type-check
npm run build  # outputs to backend/dist
npm start      # runs the compiled server

# Frontend build
cd ../frontend
npm run build  # creates frontend/dist
npm run preview  # optional: preview build locally
```

Serve the frontend build through any static host (Vercel, Netlify, S3) and point it to the deployed backend via `VITE_API_URL`.

---

## Features

- **Authentication:** Signup, login, JWT-based protected routes, forgot/reset password (token stored server-side, returned for demo).
- **Todos:** Create, edit, delete, toggle completion. Queries and mutations are fully typed with Zod guards.
- **Error Handling:** Backend errors are captured and logged into MongoDB `logs` collection; frontend displays friendly messages.
- **State Management:** Zustand for auth/session, React Query for server state, React Hook Form + Zod for validation.

---

## Troubleshooting

- **Node version errors:** Ensure `node -v` reports ≥ 20.19. Older versions will crash with Vite 7.
- **Mongo connection issues:** Double-check `MONGODB_URI`, allowed IPs in Atlas, and that TLS is enabled.
- **JWT errors:** Delete `localStorage['todo-auth']` if tokens go stale, or just click “Logout”.
- **Port conflicts:** Change `PORT` in `backend/.env` or pass `--host --port` to Vite.

---

## Scripts Reference

| Location | Script            | Purpose                          |
| -------- | ----------------- | -------------------------------- |
| backend  | `npm run dev`     | ts-node-dev watcher              |
| backend  | `npm run lint`    | TypeScript type-check            |
| backend  | `npm run build`   | Compile to `dist/`               |
| backend  | `npm start`       | Run compiled server              |
| frontend | `npm run dev`     | Vite dev server                  |
| frontend | `npm run build`   | Production build                 |
| frontend | `npm run preview` | Preview production build locally |

---

## API Overview

- `POST /api/auth/signup` – create an account.
- `POST /api/auth/login` – returns `{ user, token }`.
- `GET /api/auth/me` – fetch current user (requires `Authorization: Bearer <token>`).
- `POST /api/auth/forgot-password` – returns a reset token (demo flow).
- `POST /api/auth/reset-password` – supply token + new password.
- `GET /api/todos` – list todos owned by the authenticated user.
- `POST /api/todos` – create todo.
- `PATCH /api/todos/:id` – update title/description/completion.
- `PATCH /api/todos/:id/toggle` – flip completion state.
- `DELETE /api/todos/:id` – delete todo.

---

## Contributing / Notes

- Stick to TypeScript for both server and client.
- Run `npm run lint` (backend) before committing to catch type errors.
- Feel free to extend schemas/components, but keep Zod guards updated.

Enjoy building! This project is intentionally lightweight so you can add your own email service, UI library, or deployment setup when you’re ready.
