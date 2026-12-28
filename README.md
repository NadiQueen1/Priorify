# Priorify
Multi-user to-do list frontend: registration, login, lists, tasks and live statistics.

**Stack:** React, Vite, React Router, Axios, Lucide, plain CSS.

## Practice without a backend
Set `VITE_API_URL=http://localhost:4000` in `.env`, run `npm run mock` in one terminal and `npm run dev` in another. Data is lost when the practice server stops.

## Run locally
    npm install
    cp .env.example .env
    npm run dev
`npm run build` outputs to `dist/`.

`VITE_API_URL`: backend origin, without `/api` and without a trailing slash. It is public, so never put secrets in it.

## Backend contract (coordinate with backend developer)
- Auth: cookie session (HttpOnly, Secure). `POST /api/auth/register {name,email,password}`, `POST /login {email,password}`, `POST /logout`, `GET /me` returns the user (401 if signed out).
- Lists: `GET|POST /api/lists`, `PATCH|DELETE /api/lists/:id`. Shape `{id,name}`.
- Tasks: `GET|POST /api/lists/:id/items`, `PATCH|DELETE /api/items/:id`. Shape `{id,title,completed,dueDate,priority}` where `dueDate` is a nullable `YYYY-MM-DD` string and `priority` is `low`, `medium`, or `high` (default `medium`). Create/update requests accept `title`, `completed`, `dueDate`, and `priority`.
- Responses may be the value itself or wrapped in `data`. Errors: `{message}`.
- CORS: exact frontend origin with credentials. Cross-site cookies need `SameSite=None; Secure`.
- CSRF: Axios sends the `XSRF-TOKEN` cookie as `X-XSRF-TOKEN` only if the page can read that cookie. A separate backend domain needs another mechanism.
- The backend must enforce password hashing, validation and ownership of every list and item.

## Deploy
On Vercel, set `VITE_API_URL` and deploy (`vercel.json` handles SPA routes). Netlify uses `public/_redirects`. A same-site custom domain for both apps avoids third-party cookie blocking.

## Known issues
- Not yet tested against a real backend or on a live URL.
- Statistics load one request per list.
- Shared-list invitations and roles are deferred until the team defines their API.
- Reminders run while the dashboard is open; browser notifications are optional and require permission. Scheduled email/push reminders need backend support.
- The practice backend is in-memory only and is not secure or suitable for deployment.

## Tests
Run `npm test` for task date, reminder, filter, and sort utility tests.
