# Priorify

Priorify is a task and list manager built with React, Vite and Supabase.

## Features

- Register, log in and manage a Supabase authentication session.
- Create, rename, delete and switch between lists.
- Add, edit, complete and delete tasks, with due dates and priorities.
- Search, filter and sort tasks; view progress.
- Responsive layout, light/dark settings and optional email recovery.

## Run locally

Install a Node.js LTS version compatible with Vite (Node 22.12+ or a supported newer LTS).

```sh
npm ci
```

Copy `.env.example` to `.env`. Enter the existing Supabase project URL and publishable (or legacy anon) key.

```dotenv
VITE_SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR-PUBLISHABLE-KEY
```

Never use a service-role key, secret key or database password in Vite. All VITE_ variables are public in the browser.

Check the database table structure and ownership policies with Developer 1. If there are no existing lists/tasks tables, `supabase/schema.sql` is a fresh-database setup script. Do not run it over existing tables.

```sh
npm run dev
npm test
npm run build
```

Open the local address Vite prints, usually http://localhost:5173. No mock server is required. The app talks directly to the Supabase client and database (Supabase SDK browser session, not the original mock HTTP-only cookie design). User-level Row Level Security (RLS) is mandatory.

## Data contract

The screen uses list `{id,name}`; task `{id,listId,title,completed,dueDate,priority}`. On the database side, `tasks` uses `list_id,is_done,due_date,priority`, which the service layer maps. Dates are YYYY-MM-DD or null. Priorities are low, medium or high.

The SQL schema assumes ownership is stored in `user_id` (default auth.uid()) and tasks refer to a list owned by the same user. It prevents anonymous access and cross-user read/write with RLS, and cascades deletion to a list's tasks. Check the actual project's schema before use.

## Deployment

Build command: `npm ci && npm run build` (or configure npm ci as install and npm run build as build).
Output directory: `dist`.
Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY before building.
The hosting platform must rewrite client-side routes to `index.html`; the existing Vercel configuration supplies this fallback. Set the Supabase Authentication Site URL to the deployed HTTPS site, plus allowed redirect URLs for /reset-password and /login as appropriate. A static host such as Joytree can be used if it supports SPA routing and the configured build variables; Vercel is a fallback.

See `BACKEND_HANDOVER.md` for integration, live tests and merge steps. The mock server remains only for historical UI development and must not be deployed.
