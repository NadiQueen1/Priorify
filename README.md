# Priorify

Priorify is a task and list manager built with React and Vite.

## Features

- Register, log in, and manage a cookie based session.
- Create, rename, delete, and switch between lists.
- Add, edit, complete, and delete tasks.
- Set due dates and priorities; search, filter, and sort tasks.
- View task counts and completion progress.
- Use the responsive layout and optional light theme.

## Run locally

Requirements: Node.js 20+ and npm.

```sh
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` in `.env` to the backend origin, without `/api` or a trailing slash. The frontend normally runs at `http://localhost:5173`.

```sh
npm run build
npm run preview
```

## Backend API

The frontend expects these endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Create an account with `{name,email,password}` |
| `POST` | `/api/auth/login` | Start a session with `{email,password}` |
| `POST` | `/api/auth/logout` | End the current session |
| `GET` | `/api/auth/me` | Return the signed-in user |
| `GET`, `POST` | `/api/lists` | Get lists or create one with `{name}` |
| `PATCH`, `DELETE` | `/api/lists/:id` | Rename or delete an owned list |
| `GET`, `POST` | `/api/lists/:id/items` | Get tasks or create a task |
| `PATCH`, `DELETE` | `/api/items/:id` | Update or delete an owned task |

List shape: `{id,name}`. Task shape: `{id,title,completed,dueDate,priority}`. Dates use `YYYY-MM-DD` or `null`; priorities are `low`, `medium`, or `high`. Responses can be returned directly or wrapped in `{data: ...}`. Errors should include a `message`.

The backend must validate input, hash passwords, manage secure sessions, and enforce ownership on every list and task operation. Configure credentialed CORS for the exact frontend origin and apply the backend's CSRF protections.

## Deployment

Set `VITE_API_URL` on the static host. Vercel and Netlify SPA fallback files are included. The mock server in `mock-backend/server.js` is for local UI development; it uses in-memory data and is not suitable for production.
