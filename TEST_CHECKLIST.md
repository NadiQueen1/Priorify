# Requirements Checklist and Testing Report

This checklist follows the recorded original To-Do List Web App brief. A pass means the specific test was performed successfully. Backend validation, directly observed live browser tests and team-confirmed live tests are reported separately.

**Live website:** [https://priorify-i.joytree.site](https://priorify-i.joytree.site) (Joytree)  
**Last updated:** 30 December 2026

## Compulsory features

| Requirement | Current status | Evidence or action |
| --- | --- | --- |
| Register an account | Backend and live browser passed (team-confirmed) | Team confirmed successful new-account registration on the live website. |
| Log in and log out | Live browser passed | Valid sign-in, sign-out and redirect verified. |
| Stay logged in after refreshing | Live browser passed | Session remained active after refresh. |
| Protect private pages | Live browser passed | Direct dashboard visits after logout redirected to login. |
| Show clear authentication errors | Live browser passed (team-confirmed) | Incorrect login credentials and duplicate-email registration produced appropriate error feedback. |
| Create a named list | Live browser passed | Two separate temporary lists were created. |
| Rename a list | Live browser passed | Renamed list was retained after refresh. |
| Delete a list with confirmation | Live browser passed | Cancellation and confirmed deletion worked. |
| Show only the user's own lists | Backend and live browser passed | Two-account backend validation passed; a personal account and the judges' demo account showed only their own distinct lists. |
| Add an item | Live browser passed | Standard and guided task creation worked. |
| Edit an item's text | Live browser passed | Title, priority and due date changes were retained. |
| Mark an item done and reopen it | Live browser passed | Toggled completion and reopened the task. |
| Show completed items differently | Live browser passed | Completed tasks had checked boxes and line-through styling, while an open task did not. |
| Delete an item | Live browser passed | Cancellation and confirmed deletion worked. |
| Show how many items are open | Live browser passed | List-specific open task count updated. |
| Store lists and tasks on the server | Backend and live browser passed | Lists, tasks and edits persisted after refresh; temporary test records were removed. |
| Show the same lists on a different device or browser | Cross-device passed (team-confirmed) | The saved profile, two list names and their two open tasks per list matched between the phone and desktop browser. |
| Prevent access to another user's data | Two-account backend test passed | Cross-user read, edit, delete and insert restrictions were tested against Supabase. |

## Technical and submission checks

| Requirement | Current status |
| --- | --- |
| Public HTTPS link | Verified live: https://priorify-i.joytree.site |
| Passwords handled by Supabase authentication | Implemented; sign-in and sign-out verified. |
| Actual keys and passwords not committed to GitHub | Environment example contains placeholders. Continue to keep credentials out of source control. |
| Use the app on phone and desktop | Desktop workflow passed; mobile sidebar correction deployed and user reported successful mobile retest. |
| A first-time user can sign up, create a list and complete a task | Required constituent functions passed | New-account registration was confirmed by the team; list creation and task completion were verified in desktop live testing. |
| Another developer can run the project using the README | Installation, configuration and build instructions documented; fresh checkout verification recommended. |
| Source code repository link | https://github.com/NadiQueen1/Priorify |
| README with actual hosting information and known issues | Updated with verified live URL and current limitations. |
| Judges' test account with a list and mixed task statuses | Live browser passed: intended demo sign-in, one demonstration list, two completed and three open tasks, 40% progress. Demo data unchanged. |

The demonstration video is optional and must not exceed three minutes.

## Testing carried out

- Earlier approved live Supabase validation with two disposable accounts passed registration, login, list/task CRUD, task completion and account-isolation checks.
- Recorded local test run: 17 passed, zero failed, one opt-in live security test skipped. Recorded Vite production build succeeded with a non-blocking bundle-size warning.
- Desktop live testing on 30 December covered authentication, session persistence, private route redirects, list/task management, task priorities and due dates, guided creation, search, status filters and input validation.
- Profile name saving and persistence after page refresh passed; original name was restored. All temporary test records were removed and the original account data was preserved.
- The team confirmed the final live authentication checks all passed: new-account registration, valid/invalid login, duplicate-email handling, password recovery/reset, logout and session persistence.
- Mobile sidebar visibility correction `fb711a3` was verified in the deployed stylesheet and the user reported completing mobile retesting.
- The judges' demo account was configured earlier with a list containing two completed and three open tasks. The intended demo login was subsequently verified in the live browser: five total tasks, two complete, three open, and the demo account had only the expected list. No demo data was changed. Credentials must be shared privately.

See [LIVE_TEST_RESULTS.md](LIVE_TEST_RESULTS.md) for the detailed report.

## Bugs and remaining work

| Issue | Action | Status / owner |
| --- | --- | --- |
| Blank list or task names | Added clear validation messages; live list/task blank input tests passed. | Resolved — Developer 4 |
| BUG-001: Mobile sidebar hidden | Fixed CSS, confirmed main commit and live deployment; user completed mobile retest. | Resolved — Developer 2 |
| Browser-local profile name | Updated Supabase Auth name metadata; save and page-refresh persistence tested. | Fixed — Developer 4; same profile name confirmed across phone and desktop |
| Authentication and registration | Team confirmed new account registration, correct/incorrect credentials and duplicate-email feedback passed on the live site. | Completed — Developer 1 / Developer 4 |
| Password recovery | Team confirmed password recovery and reset passed on the deployed site. | Completed — Developer 1; optional feature |
| Same-account cross-device data | Saved profile, lists and open-task counts matched across phone and desktop (phone result confirmed by the user). | Completed — Developer 4 |
| Judges' demo sign-in | Confirmed intended demo account, sample list, and mixed task statuses on the deployed website. | Completed — Developer 4 |
| Final hosting link | Joytree HTTPS and route handling confirmed. | Completed — Developer 3 |

## Final review

All recorded compulsory functional checks have passed; the team-confirmed authentication tests close the last pending functional checks. All four developers' assigned implementation, deployment and acceptance responsibilities are complete. The application is ready for submission based on this recorded checklist. Share judges' credentials privately and provide the repository and live links through the approved submission process. A fresh checkout by another developer is recommended but was not separately verified. The demonstration account password, secret keys and real environment files must not be committed to GitHub.
