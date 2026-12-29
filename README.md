# Priorify

Priorify is a simple to-do list web application that helps users organise their daily tasks. Users can create a personal account, group tasks into lists, and keep track of what they have completed.

## Tools used

- React – for the screens and user interface.
- Vite and Node.js – for running and building the project during development.
- Supabase – for user accounts, the PostgreSQL database and access rules.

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

These commands run the automated tests and prepare the application for hosting. A separate live database security test is described in [BACKEND_HANDOVER.md](BACKEND_HANDOVER.md). The results and the remaining manual checks are in [TEST_CHECKLIST.md](TEST_CHECKLIST.md).

## Deployment

The deployment team is preparing a public HTTPS link. The actual hosting platform and live link must be added here once deployment is confirmed.

- Install command: `npm ci`
- Build command: `npm run build`
- Output folder: `dist`

Set the two Supabase environment variables on the hosting platform before building. Configure the host to send application routes (including the dashboard and login routes) to `index.html`, and set the correct HTTPS site URL and allowed authentication redirects in Supabase.

The old `mock-backend` folder was used when building the screens. It is not needed for the current application.

## Known issues and checks still needed

- Verify that the list menu works on mobile screens and that users can create, rename, switch between and delete lists.
- Profile name changes currently stay in the browser rather than being saved back to Supabase. Profile editing is an extra feature, not a compulsory requirement.
- Test email password recovery and the full sign-in flow on the live website. Password recovery is optional.
- Check wrong-password and duplicate-account messages on the live website, and keep the judges' test account details separate from this public repository.

## Backend files

See the [Guide to Backend Files](backend/README.md) for links to the code that connects the frontend to Supabase, manages authentication and handles lists and tasks.
