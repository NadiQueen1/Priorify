# Guide to Backend Files

Priorify uses Supabase to handle user accounts and store lists and tasks. This means we do not need a separate backend server.

The files below are already in the project. Click any file name to open it directly.

## Backend files

| File | What it does |
| --- | --- |
| [supabase.js](../src/lib/supabase.js) | Connects Priorify to Supabase. |
| [authService.js](../src/services/authService.js) | Allows users to register, log in, log out and request a password reset. |
| [AuthContext.jsx](../src/context/AuthContext.jsx) | Keeps track of whether a user is logged in. |
| [listService.js](../src/services/listService.js) | Allows users to create, view, rename and delete lists. |
| [taskService.js](../src/services/taskService.js) | Allows users to create, view, edit, complete and delete tasks. |
| [dataApi.js](../src/lib/dataApi.js) | Helps the app save and retrieve lists and tasks from the database. |
| [api.js](../src/lib/api.js) | Contains functions used when communicating with Supabase. |
| [schema.sql](../supabase/schema.sql) | Sets up the database tables and rules that prevent users from accessing each other's data. |
| [inspect.sql](../supabase/inspect.sql) | Helps check the database tables and security rules. |

## Setup and testing

- [Environment settings](../.env.example) — shows the Supabase details needed to run the app.
- [Backend handover](../BACKEND_HANDOVER.md) — explains how to set up and deploy the app.
- [Data API tests](../src/lib/dataApi.test.js) and [security test](../security-test.mjs) — help check that the backend works correctly.
- [Live test results](../LIVE_TEST_RESULTS.md) — shows the results of the backend tests.

## Important notes

- Use the latest version of the `main` branch for deployment.
- Follow the [project README](../README.md) to connect the app to Supabase. Never upload secret keys or database passwords to GitHub.
- The database itself is hosted on Supabase. Only use the schema file to set up a new database; check existing tables first.
- The [mock-backend](../mock-backend) folder was used for testing earlier in development. It is no longer needed to run the current app.
