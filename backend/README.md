# Priorify backend

Priorify uses Supabase for its backend. Supabase provides authentication and hosts the database, so the project does not need a separate Node.js backend server.

This folder is a guide to the backend code already in the repository. The links below open the actual files, not extra copies.

## Backend files

| File | What it does |
| --- | --- |
| [supabase.js](../src/lib/supabase.js) | Connects the app to the Supabase project. |
| [authService.js](../src/services/authService.js) | Handles account registration, login, logout and password recovery requests. |
| [AuthContext.jsx](../src/context/AuthContext.jsx) | Manages the signed-in user's session in React. |
| [listService.js](../src/services/listService.js) | Handles creating, viewing, renaming and deleting lists. |
| [taskService.js](../src/services/taskService.js) | Handles creating, viewing, updating and deleting tasks. |
| [dataApi.js](../src/lib/dataApi.js) | Connects the list and task operations to the database and maps database fields to the frontend. |
| [api.js](../src/lib/api.js) | Shared helpers for Supabase operations. |
| [schema.sql](../supabase/schema.sql) | Defines the database tables and user-level access rules for a fresh project. |
| [inspect.sql](../supabase/inspect.sql) | Helps check the existing database structure and policies. |

## Setup and testing

- [Environment variable example](../.env.example) — shows which Supabase configuration values are needed.
- [Backend handover](../BACKEND_HANDOVER.md) — integration and deployment instructions.
- [Data API tests](../src/lib/dataApi.test.js) and [security test](../security-test.mjs) — backend checks.
- [Live test results](../LIVE_TEST_RESULTS.md) — results of testing against the Supabase project.

Use the latest `main` branch for deployment. Configure the Supabase project URL and publishable key as described in the main [README](../README.md). Do not commit secret keys or database passwords. Only run the schema script on a fresh database; check the existing tables first.

The live database and authentication settings are managed in Supabase, not stored in GitHub. The old [mock-backend](../mock-backend) folder was used during development and is not needed to deploy the current app.
