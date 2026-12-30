# Priorify — continue Developer 1's work

> **Update (30 December 2026):** This is the original backend integration handover. Its historical branch, test-count and deployment instructions describe that stage of development. The integrated Supabase implementation, later profile correction and mobile correction are now on `main`, and the application is deployed at [https://priorify-i.joytree.site](https://priorify-i.joytree.site). For current status, see [README.md](README.md), [LIVE_TEST_RESULTS.md](LIVE_TEST_RESULTS.md) and [TEST_CHECKLIST.md](TEST_CHECKLIST.md).

**Live validation status:** The team’s existing Supabase project was reached successfully. Developer 1 added the missing priority column. All approved live registration, login, list/task CRUD, priority/due date, completion, cascade deletion and two-account access-control tests passed after the integration correction. Do not run the fresh-schema script against the existing project.

**Base:** the existing `supabase-auth` branch, commit `d338f46`, as inspected in Pull Request #4. This handover keeps Developer 1's direct Supabase client and authentication service, connects her database helpers to Developer 2's React pages, and fixes the priority test. It is NOT the previously proposed separate Node.js backend.

## Important first step

Ask Developer 1 for access to the team's **existing** Supabase project, its URL and **publishable key**, and the table definitions/policies for lists and tasks. She does not need to share any personal password, secret key or database password. Do not create a second database or run the fresh schema over her existing tables.

Use the read-only queries in `supabase/inspect.sql` in the Supabase SQL Editor to check her existing schema. They inspect only column/constraint/security metadata, not user data. Compare the output with the following expected columns:

- lists: id, name, created_at; a user-ownership column with the authenticated user's ID as its default.
- tasks: id, list_id, title, is_done, due_date, priority, created_at; ownership enforced through the user and/or parent list.
- The app expects task priority to be one of low/medium/high and wants list deletion to delete its tasks. On the existing project, the new-task completion status is supplied by the database default (is_done = false); sending is_done explicitly caused a column-permission error, so the corrected service deliberately omits it when inserting.
- Every table must have RLS enabled, with no anonymous access to private data and policies for the authenticated owner's read/insert/update/delete. The supplied new-project schema uses user_id and a composite foreign key to enforce same-owner tasks.

If the project has no lists/tasks tables at all, use `supabase/schema.sql`. If tables already exist, ask Developer 1 to confirm or update their schema and policies; don't drop, rename or replace any data. If her tables use different column names, adjust src/lib/dataApi.js after reviewing the actual schema instead of guessing.

## 1. Get the branch on your computer

If you haven't cloned the repository already:

```powershell
git clone https://github.com/NadiQueen1/Priorify.git
cd Priorify
```

If you already cloned it, open the repository folder. Coordinate with Developer 1 so she does not edit the same files at the same time. Start a separate branch from her work:

```powershell
git fetch origin
git switch -c backend-integration origin/supabase-auth
git log -1 --oneline
```

The reviewed base is d338f46. If her branch has additional commits, review them before copying the changes. Do not overwrite newer work. Extract the ZIP over the repository root (where package.json, src and public already exist), retaining the directory structure. The ZIP only contains new/changed files; it is not a full standalone project.

```powershell
Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\Priorify_Backend_Live_Tested.zip" -DestinationPath . -Force
```

The package also contains a `priorify-continuation.patch` if a developer prefers applying a unified Git patch to the original branch. Use either the patch OR the replacement files, not both. The patch can be checked with `git apply --check priorify-continuation.patch` from the original branch only. Using the ZIP extraction method means the files are already applied.

## 2. Configure database connection and run the app

Use a supported Node.js LTS version and enter these in PowerShell:

```powershell
npm ci
Copy-Item .env.example .env
notepad .env
```

Replace the placeholder values with the (public) project URL and publishable key. Use her existing project, with the confirmed database tables/security policies. Do not commit .env. If you already have a .env containing real values, edit it rather than overwriting it.

```powershell
npm run dev
```

Open the address shown, normally http://localhost:5173. There is no Node server to start; Supabase is the backend. Do not start npm run mock.

In Supabase Authentication, ensure the local URL is allowed for email confirmation/recovery. Use `http://localhost:5173/reset-password` in redirect URLs. For live deployment, replace localhost with the real HTTPS origin. If the built-in email service is restricted, use an authorised demo-only confirmed test account or configure an SMTP provider; do not disable security arbitrarily.

## 3. Tests before merging

```powershell
npm test
npm run build
```

The 14 automated offline tests cover the list/task integration using the real Supabase SDK with simulated responses, and existing frontend task tools. The bundled live security test intentionally skips by default; an independent live validation against the actual Supabase project has passed.

On the actual app, two team members should test:

1. Confirm that registration and sign-in work using an accessible test email. Wrong credentials should fail.
2. Create a list and rename it. Create tasks with a due date and high/medium/low priority.
3. Edit a task, complete it, then reopen it. Refresh the site and verify changes remain.
4. Log out and log back in. The data should still be there.
5. Sign into a second confirmed test account in a separate incognito browser. It must NOT see the first user's lists or tasks.
6. Delete a task, then delete a list. Refresh. Verify no deleted records return and the existing confirmation modals still work.
7. Optional: request a password recovery email. Follow the link to the reset page, choose a new password and sign in again. A direct visit while signed out cannot update a password.

For the more thorough security test, ask Developer 1 to create two dedicated confirmed **test** accounts. Put their credentials in your local .env (NOT VITE_ variables, and never commit them):

```dotenv
TEST_A_EMAIL=your-first-test-email
TEST_A_PASSWORD=your-first-test-password
TEST_B_EMAIL=your-second-test-email
TEST_B_PASSWORD=your-second-test-password
```

Then run `npm run test:live`. It creates/deletes its own temporary test records and checks that the accounts cannot see, edit, delete or add tasks to each other's lists. Only use this on the team's authorised test project/accounts; the script does not use service-role privileges. The real RLS and account isolation are only verified after this passes.

## 4. Send changes to the team

When the actual Supabase connection works, check `git status --short`. Never commit .env, node_modules or dist. If you used the full ZIP extraction, do not commit the duplicate patch. Stage only the changed source/setup files:

```powershell
git add .env.example README.md BACKEND_HANDOVER.md package.json security-test.mjs src/lib/api.js src/lib/dataApi.js src/lib/dataApi.test.js src/lib/supabase.js src/services/listService.js src/services/taskService.js src/services/authService.js src/context/AuthContext.jsx src/main.jsx src/pages/ResetPage.jsx src/utils/tasks.js supabase/schema.sql supabase/inspect.sql
git commit -m "Connect lists and tasks to Supabase and complete integration tests"
git push -u origin backend-integration
```

Ask Developer 1 to review the changes; the new branch includes her authentication commit. Coordinate so the team merges only one complete version into main rather than merging competing backend implementations. Do not approve Pull Request #4 on its own before the completed integration is reviewed.

## 5. Developer 3: deployment

This approach uses direct Supabase, so no custom Node.js backend is required in production.
- Build: npm ci && npm run build (or install npm ci, build npm run build).
- Publish: dist.
- Build variables: VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (the public key only). Rebuild after setting them.
- Joytree must support SPA fallback to index.html. If not, Vercel with Vite preset and the existing vercel.json is the fallback.
- Configure Supabase Auth Site URL and allow the real https://your-site/reset-password and https://your-site/login. Test sign-in, refresh, tasks and account isolation on the actual public site.

## What was verified and what remains

- 14 automated tests passed; the separately run live validation passed with two disposable accounts. It verified real registration, login, list creation/renaming/deletion, task creation/editing/completion/priority/date/deletion, cascade deletion and denial of cross-user list/task reads, edits, deletes and task insertion. Temporary records were cleaned up. The manually invoked bundled live security test remains available for teammates.
- Production Vite build passed with the actual project configuration. Credentials and the .env file are not included in this package.
- Existing visual design and list/task screens are unchanged; the reset page removes the direct unauthenticated password-change shortcut.
- At the time of this handover, the optional profile-name setting was browser-local. It was later corrected in commit `f9870e4` to save through Supabase Auth, and live page-refresh persistence was verified. Supabase uses the browser SDK session, not the mock backend's cookie design. If the competition explicitly requires HTTP-only cookies, that is a different architecture and must be agreed by the team.
- Live access-control behavior passed for the two test accounts, but the exact full dashboard policy definitions were not independently inspected. The real browser workflow, optional email recovery and deployment still need manual testing. The fresh schema is an assumption based on Developer 1's helpers, not a verified copy of her actual project; do not run it on the existing project.
