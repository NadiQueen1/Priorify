# Priorify — frontend

A responsive React frontend for a multi-user task and list manager. This repository folder contains **frontend code only**. It does not implement authentication, database storage, authorization, or a production API; those responsibilities belong to the backend developer.

## Frontend features

- Registration, login, logout, session restoration, and protected dashboard routes.
- List creation, renaming, deletion, and selection.
- Task creation, editing, completion/reopening, and deletion.
- Due dates, priorities, overdue/due-today indicators, progress statistics, search, filters, and sorting.
- Focus filter, clear-filters action, `/` search shortcut, and `N` new-task shortcut.
- Calendar by due date, daily summary, Kanban workflow, task recurrence settings, subtasks/checklists, per-list productivity analytics, and browser reminder controls.
- Responsive layout, light/dark theme preference, accessible labels/focus states, and optional browser reminders.
- API service layer separated from UI components; no localStorage-based fake account or task persistence.

## Run the frontend

Requirements: Node.js 20+ and npm.

```sh
npm install
cp .env.example .env
npm run dev
```

The frontend normally runs at `http://localhost:5173`. Set `VITE_API_URL` in `.env` to the backend origin, without `/api` and without a trailing slash. Example:

```env
VITE_API_URL=http://localhost:4000
```

`VITE_API_URL` is exposed to the browser. Never put secrets, database credentials, or private API keys in it.

Build and test:

```sh
npm test
npm run build
npm run preview
```

## Backend integration contract

The frontend expects a backend implementing these endpoints:

| Method | Endpoint | Expected behavior |
|---|---|---|
| `POST` | `/api/auth/register` | Accept `{name,email,password}` and create an account. |
| `POST` | `/api/auth/login` | Accept `{email,password}` and start a session. |
| `POST` | `/api/auth/logout` | End the current session. |
| `GET` | `/api/auth/me` | Return the signed-in user; return `401` when signed out. |
| `GET`, `POST` | `/api/lists` | List the current user's lists; create with `{name}`. |
| `PATCH`, `DELETE` | `/api/lists/:id` | Rename with `{name}` or delete an owned list. |
| `GET`, `POST` | `/api/lists/:id/items` | List items or create an item in an owned list. |
| `PATCH`, `DELETE` | `/api/items/:id` | Update or delete an item owned by the current user. |

Expected list shape: `{id,name}`.

Expected item shape: `{id,title,completed,dueDate,priority,recurrence,subtasks,status}`. `recurrence` is `none`, `daily`, `weekly`, or `monthly`; `subtasks` is an array of `{id,title,completed}`; `status` is `todo`, `in-progress`, or `done`. `dueDate` is `null` or a valid `YYYY-MM-DD` string. `priority` is `low`, `medium`, or `high`. Create/update requests may also include `recurrence`, `subtasks`, and `status`. Responses may be returned directly or wrapped in `{data: ...}`. Errors should use `{message: "..."}`.

### Authentication, privacy, and security requirements

- Prefer server-managed sessions in `HttpOnly; Secure` cookies. The frontend sends requests with credentials enabled; it does not store passwords or session tokens in localStorage.
- Configure CORS for the exact deployed frontend origin and allow credentials. Never use `Access-Control-Allow-Origin: *` with credentials.
- If frontend and API are cross-site, cookies generally require `SameSite=None; Secure`; browser third-party-cookie restrictions may still interfere. A same-site custom domain is more reliable.
- Implement CSRF protection appropriate to the deployment. Axios is configured to send a readable `XSRF-TOKEN` cookie as `X-XSRF-TOKEN` where available. If the API uses a different CSRF scheme, agree on it with the frontend developer and update `src/services/api.js` accordingly.
- The backend must hash passwords, validate all input, rate-limit authentication endpoints, expire/revoke sessions, and enforce ownership on **every** list and item read/write/delete. Hiding another user's data in the UI is not authorization.
- Return `401` for unauthenticated requests and a non-disclosing `404` for records the current user does not own.

## Deployment notes

The frontend can be deployed to a static host such as Vercel or Netlify. Configure `VITE_API_URL` to the deployed API origin and configure SPA fallback routing (`vercel.json` and `public/_redirects` are included). HTTPS, persistent storage, account security, and user isolation must be provided and verified by the backend and hosting configuration.

This frontend has **not** been tested against a real backend or published to a live URL. A working production deployment cannot be claimed until the API is connected and end-to-end checks pass.

## Practice mock server (not production)

`mock-backend/server.js` is a local UI integration aid only. It stores data in memory and uses plaintext passwords. It is intentionally not suitable for real users, public deployment, security testing, or judging requirements involving persistent data and account isolation.

## Current test coverage

`npm test` runs the task utility tests for local date handling, due status, reminders, filtering/sorting, priority normalization, created-task response handling, and Focus filtering. It does not test a live API, database persistence, or server-side user isolation.


## Added productivity features and backend responsibilities

- **Calendar:** groups the currently loaded tasks by `dueDate`. It is a frontend view; date changes still need to be saved through the item API.
- **Recurring tasks:** the UI stores a recurrence choice (`none`, `daily`, `weekly`, `monthly`) on a task. The backend must validate and persist this field and generate the next occurrence when a recurring task is completed. The frontend stores and displays the repeat rule and lets users edit it from the Recurring tasks page. It does not run a reliable background scheduler or create future occurrences by itself.
- **Smart reminders:** optional browser notifications can alert about tasks due today or overdue while the dashboard is open. Browser permission is controlled by the user. Reliable scheduled reminders, email/SMS/push delivery, and reminders while the app is closed require backend scheduling and delivery.
- **Kanban:** tasks can be moved between `todo`, `in-progress`, and `done`; the frontend sends these changes through `PATCH /api/items/:id`. The frontend keeps `status` and `completed` in sync in its workspace state; the backend must persist both consistently (`done` means completed).
- **Subtasks/checklists:** the task editor accepts a checklist array (`[{id,title,completed}]`). The backend must store and return this field for it to survive refreshes and synchronize across devices. The UI captures checklist entries, displays progress, and saves individual subtask completion changes through the item update endpoint.
- **Productivity analytics:** current totals and per-list completion rates are calculated from the tasks returned by the API. Historical weekly/monthly trends require a backend activity/event history endpoint.
- **Daily summary:** derives today's due, overdue, upcoming and open tasks from the currently loaded data. A scheduled email/push summary requires backend support.

The existing API endpoints remain the integration surface; the extended item fields above should be added to the backend's item schema and validation. These additions are frontend-ready but do not imply that recurring scheduling, server notifications, historical analytics, or persistent subtasks are implemented server-side.

## Sidebar navigation update

The productivity tools are now available directly in the purple sidebar: Daily summary, Calendar, Recurring tasks, Smart reminders, Kanban board, Subtasks & checklists, and Productivity analytics. Selecting a sidebar item switches the main workspace to that feature. On smaller screens, selecting an item also closes the navigation drawer.

## Dedicated workspace pages

Every dashboard navigation item now has its own client-side route instead of switching content inside a single dashboard view:

- `/dashboard` — Overview
- `/dashboard/summary` — Daily summary
- `/dashboard/calendar` — Calendar
- `/dashboard/recurring` — Recurring tasks
- `/dashboard/reminders` — Smart reminders
- `/dashboard/board` — Kanban board
- `/dashboard/checklists` — Subtasks and checklists
- `/dashboard/analytics` — Productivity analytics
- `/dashboard/lists/:listId` — Individual task list

The shared dashboard shell keeps the purple sidebar and header visible while the main page changes. The Vercel rewrite in `vercel.json` supports direct navigation and refreshes on these routes.


## Connected demo screens

The frontend includes connected sign-in, account creation, password reset, dashboard, a three-step new-task flow (details, organisation, review, success), profile, and settings screens. The demo account and workspace data are simulated in browser `localStorage`; they are not secure authentication or server persistence. Create an account from `/register`, then use the dashboard's **New task** action. The demo password reset changes the password locally for an existing demo account.

Additional routes: `/forgot-password`, `/dashboard/new-task`, `/dashboard/profile`, and `/dashboard/settings`. On small screens, the dashboard provides a fixed bottom navigation bar.
