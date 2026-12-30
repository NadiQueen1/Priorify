# Priorify

**Live application:** [https://priorify-i.joytree.site](https://priorify-i.joytree.site)  
**Hosting:** Joytree (HTTPS)

Priorify is a simple to-do list web application that helps users organise their daily tasks. Users can create a personal account, group tasks into lists, and keep track of what they have completed.

## Tools used

- React – for the screens and user interface.
- Vite and Node.js – for running and building the project during development.
- Supabase – for user accounts, the PostgreSQL database and access rules.
- Joytree – for hosting the application and making it accessible online.
- GitHub – for storing the source code, version control and team collaboration.

The app uses Supabase directly, so we do not need to run a separate Node.js backend server.

## Main features

- Create an account, log in and log out.
- Create, rename and delete personal lists.
- Add, edit, complete, reopen and delete tasks.
- View how many tasks are still open in each list.
- Save lists and tasks online so users can access their own data again.
- Set task priorities and due dates, search and filter tasks, and switch between light and dark mode.

## How to run locally

1. Install Node.js (a supported LTS version, 22.12 or later) and download the project from GitHub.
2. Open a terminal in the project folder and run:

   ```sh
   npm ci
   ```

3. Copy `.env.example` to a new file called `.env`. Enter the existing Supabase project URL and publishable key:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR-PUBLISHABLE-KEY
   ```

   Ask the team's Supabase project owner for these two values. Do not upload the `.env` file, secret keys or database passwords to GitHub. The publishable key is the public key intended for use in the browser.

   Use the team's existing project and tables. The `supabase/schema.sql` file is only for setting up a fresh database, so do not run it over the existing tables.

4. Run the following command and open the local address shown in the terminal:

   ```sh
   npm run dev
   ```

   The usual address is http://localhost:5173.

## Testing and building

```sh
npm test
npm run build
```

These commands run the automated tests and prepare the application for hosting. A separate live database security test is described in [BACKEND_HANDOVER.md](BACKEND_HANDOVER.md). The recorded acceptance results and final submission checks are in [TEST_CHECKLIST.md](TEST_CHECKLIST.md).

## Deployment

Priorify is hosted on Joytree at [https://priorify-i.joytree.site](https://priorify-i.joytree.site). The public HTTPS site, direct dashboard routing and the login redirect for signed-out users have been verified.

- Install command: `npm ci`
- Build command: `npm run build`
- Output folder: `dist`

Set the two Supabase environment variables on the hosting platform before building. Configure the host to send application routes (including the dashboard and login routes) to `index.html`. Set the Supabase Auth Site URL to `https://priorify-i.joytree.site` and ensure the correct authentication redirects are allowed, including `https://priorify-i.joytree.site/reset-password`.

The old `mock-backend` folder was used when building the screens. It is not needed for the current application.

## Testing and known limitations

- Desktop live testing passed for login/logout, session persistence, list and task management, input validation, task filtering and search, and protection of private routes.
- The mobile sidebar visibility bug was corrected in commit `fb711a3`. The updated CSS was verified on the live site, and the team confirmed a mobile retest.
- Profile name changes now use Supabase Auth; saving and persistence on refresh were tested successfully. The same saved profile, list names and open-task counts were verified across phone and desktop through a team-confirmed comparison.
- The team confirmed that live new-account registration, correct and incorrect login details, duplicate-email feedback, password recovery/reset, logout and session persistence all passed.
- A previous production build reported a non-blocking bundle-size warning. The build completed successfully.

## Judges' demo account

**Email:** `priorifyjudges@example.com`

**Password:** `Pr!QhcY4bi4FNovCmmSUtap5B8n7a`

This is a disposable account for judging only. It contains sample tasks, not personal information.

The judges' demo account was successfully signed into on the live website; the demonstration list has five tasks (two complete, three open). All recorded compulsory functional checks have passed, and the team considers the application ready for submission.

See the [live testing report](LIVE_TEST_RESULTS.md) and [requirements checklist](TEST_CHECKLIST.md) for detailed results and submission checks. Never put personal account passwords, database passwords or secret keys in this repository.

## Backend files

See the [Guide to Backend Files](backend/README.md) for links to the code that connects the frontend to Supabase, manages authentication and handles lists and tasks.
