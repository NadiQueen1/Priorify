# Requirements Checklist and Testing Report

This checklist follows the recorded original To-Do List Web App brief. A pass means the specific test was performed successfully. Backend validation and live browser tests are reported separately. A pending check is not a failed test.

**Live website:** [https://priorify-i.joytree.site](https://priorify-i.joytree.site) (Joytree)  
**Last updated:** 30 December 2026

## Compulsory features

| Requirement | Current status | Evidence or action |
| --- | --- | --- |
| Register an account | Backend passed; browser check pending | Complete one new-account walkthrough on the live site. |
| Log in and log out | Live browser passed | Valid sign-in, sign-out and redirect verified. |
| Stay logged in after refreshing | Live browser passed | Session remained active after refresh. |
| Protect private pages | Live browser passed | Direct dashboard visits after logout redirected to login. |
| Show clear authentication errors | Partly verified | Team deployment report records incorrect email/password checks; confirm duplicate-account feedback and exact messages. |
| Create a named list | Live browser passed | Two separate temporary lists were created. |
| Rename a list | Live browser passed | Renamed list was retained after refresh. |
| Delete a list with confirmation | Live browser passed | Cancellation and confirmed deletion worked. |
| Show only the user's own lists | Backend security test passed | Independent two-account backend validation passed; repeat from separate live browser accounts if needed. |
| Add an item | Live browser passed | Standard and guided task creation worked. |
| Edit an item's text | Live browser passed | Title, priority and due date changes were retained. |
| Mark an item done and reopen it | Live browser passed | Toggled completion and reopened the task. |
| Show completed items differently | Live browser partly verified | Checkbox, progress and completed status filter changed; visual crossed-out text can be checked on the final UI. |
| Delete an item | Live browser passed | Cancellation and confirmed deletion worked. |
| Show how many items are open | Live browser passed | List-specific open task count updated. |
| Store lists and tasks on the server | Backend and live browser passed | Lists, tasks and edits persisted after refresh; temporary test records were removed. |
| Show the same lists on a different device or browser | Cross-device check pending | Compare saved list/task data after signing into the same account on a second device. |
| Prevent access to another user's data | Two-account backend test passed | Cross-user read, edit, delete and insert restrictions were tested against Supabase. |

## Technical and submission checks

| Requirement | Current status |
| --- | --- |
| Public HTTPS link | Verified live: https://priorify-i.joytree.site |
| Passwords handled by Supabase authentication | Implemented; sign-in and sign-out verified. |
| Actual keys and passwords not committed to GitHub | Environment example contains placeholders. Continue to keep credentials out of source control. |
| Use the app on phone and desktop | Desktop workflow passed; mobile sidebar correction deployed and user reported successful mobile retest. |
| A first-time user can sign up, create a list and complete a task | Registration passed at backend level; complete the start-to-finish live browser sign-up walkthrough. |
| Another developer can run the project using the README | Installation, configuration and build instructions documented; fresh checkout verification recommended. |
| Source code repository link | https://github.com/NadiQueen1/Priorify |
| README with actual hosting information and known issues | Updated with verified live URL and current limitations. |
| Judges' test account with a list and mixed task statuses | Previously created and verified against Supabase. Confirm intended demo account through live website before submission. |

The demonstration video is optional and must not exceed three minutes.

## Testing carried out

- Earlier approved live Supabase validation with two disposable accounts passed registration, login, list/task CRUD, task completion and account-isolation checks.
- Recorded local test run: 17 passed, zero failed, one opt-in live security test skipped. Recorded Vite production build succeeded with a non-blocking bundle-size warning.
- Desktop live testing on 30 December covered authentication, session persistence, private route redirects, list/task management, task priorities and due dates, guided creation, search, status filters and input validation.
- Profile name saving and persistence after page refresh passed; original name was restored. All temporary test records were removed and the original account data was preserved.
- Mobile sidebar visibility correction `fb711a3` was verified in the deployed stylesheet and the user reported completing mobile retesting.
- The judges' demo account was configured earlier with a list containing two completed and three open tasks. The intended demo login still needs live verification; credentials must be shared privately.

See [LIVE_TEST_RESULTS.md](LIVE_TEST_RESULTS.md) for the detailed report.

## Bugs and remaining work

| Issue | Action | Status / owner |
| --- | --- | --- |
| Blank list or task names | Added clear validation messages; live list/task blank input tests passed. | Resolved — Developer 4 |
| BUG-001: Mobile sidebar hidden | Fixed CSS, confirmed main commit and live deployment; user completed mobile retest. | Resolved — Developer 2 |
| Browser-local profile name | Updated Supabase Auth name metadata; save and page-refresh persistence tested. | Fixed — Developer 4; cross-device check pending |
| Authentication error messages | Confirm duplicate-email feedback and complete ordinary live sign-up walkthrough. | Developer 1 / Developer 4 |
| Password recovery | Test recovery email and reset on the actual deployed domain if the optional feature is to be accepted. | Developer 1; optional |
| Same-account cross-device data | Verify the same profile, lists and tasks on two devices/browsers. | Developer 4; pending |
| Judges' demo sign-in | Confirm intended account on deployed website, including sample list and mixed task statuses. | Developer 4; pending |
| Final hosting link | Joytree HTTPS and route handling confirmed. | Completed — Developer 3 |

## Final review

Before submission, complete the remaining compulsory checks, confirm the judges' account and provide the repository and live links through the approved submission process. The demonstration account password, secret keys and real environment files must not be committed to GitHub.
