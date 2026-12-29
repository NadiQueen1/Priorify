# Requirements Checklist and Testing Report

This checklist follows the original To-Do List Web App brief. We must confirm that every compulsory feature works on the live website before submission.

**Status guide:** Passed means the stated test was performed successfully. Implemented means the feature is present in the code but still needs to be checked in a browser. Pending means that a final check is still needed.

## Compulsory features

| Requirement | Current status | What to check on the live website |
| --- | --- | --- |
| Register an account | Backend test passed | Create a new account using a test email. |
| Log in and log out | Login passed; logout supported | Log in, log out and confirm the dashboard is no longer accessible. |
| Stay logged in after refreshing | Implemented | Refresh the dashboard and check that the user stays signed in. |
| Protect private pages | Implemented; database access tests passed | Log out and open a dashboard or list link. It should return to login. |
| Show clear authentication errors | Pending browser check | Try empty fields, a wrong password and a duplicate email. |
| Create a named list | Backend test passed | Create a list called School. |
| Rename a list | Backend test passed | Change School to Assignments. |
| Delete a list with confirmation | Backend deletion passed; confirmation implemented | Cancel once, then confirm deletion of a temporary list. |
| Show only the user's own lists | Backend security test passed | Log in using another account and check that the first user's lists are not visible. |
| Add an item | Backend test passed | Add a task to a list. |
| Edit an item's text | Backend test passed | Change the task name and save it. |
| Mark an item done and reopen it | Completion tested; reopening implemented | Tick and untick the same task. |
| Show completed items differently | Implemented | Check the tick and crossed-out text. |
| Delete an item | Backend test passed | Delete a temporary task and refresh. |
| Show how many items are open | Implemented | Complete or reopen a task and check that the number changes. |
| Store lists and tasks on the server | Backend test passed | Add tasks, refresh and log back in. |
| Show the same lists on a different device or browser | Database persistence verified; browser check pending | Sign into the same account in a second browser or on another device. |
| Prevent access to another user's data | Two-account backend test passed | Check account separation, including direct list links. |

## Technical and submission checks

| Requirement | Current status |
| --- | --- |
| Public HTTPS link | Awaiting final deployment and verification. |
| Passwords handled by Supabase authentication | Implemented. |
| Actual keys and passwords not committed to GitHub | Environment example contains placeholders; keep real credentials out of the repository. |
| Use the app on phone and desktop | Pending final browser check; see the issue below. |
| A first-time user can sign up, create a list and complete a task | Pending an ordinary-user walkthrough. |
| Another developer can run the project using the README | Installation, configuration and build instructions are documented; verify from a fresh checkout if possible. |
| Source code repository link | Available. |
| README with actual hosting information and known issues | Draft ready; complete once the hosting link is confirmed. |
| Judges' test account with a list and mixed task statuses | Created and verified against Supabase; sign-in details are shared privately and not stored in the public repository. |

The demonstration video is optional and must not be longer than three minutes.

## Testing carried out

- The previous live backend tests used two separate test accounts. They passed checks for registration, login, list and task operations and the separation of private data.
- The latest validation checks reject empty names, names made only of spaces, and names longer than 200 characters.
- The latest local test run passed 17 tests, with zero failures. The opt-in live security test was skipped in that run; the earlier independent live test is documented in [LIVE_TEST_RESULTS.md](LIVE_TEST_RESULTS.md).
- The production build succeeded. Vite printed a warning about the size of a JavaScript bundle, but the build completed.
- The judges' account was created in the existing Supabase project and signed in again successfully. The list **Submission demo** contains two completed tasks and three open tasks. A live website sign-in is still needed.

## Bugs and remaining work

| Issue | Action | Owner / status |
| --- | --- | --- |
| Blank list or task names previously disabled buttons without a clear explanation | Added messages to list creation and renaming, task creation and editing, and the task creation wizard. The local tests and build passed. | Member 4; changes on the validation branch, pending review and live verification. |
| The mobile stylesheet may hide the list sidebar | Check the mobile menu and verify list management. Fix if the problem is confirmed. | Builder 2; check before submission. |
| Profile names are saved only in the browser | Record as a known limitation; fix later if time allows. This is not a mandatory feature. | Optional. |
| Wrong-password and duplicate-account feedback | Confirm the visible error messages with test accounts. | Builder 1 and Member 4; pending browser test. |
| Email password recovery | Test the recovery email on the actual deployed domain. | Optional. |
| Final hosting link | Confirm the public HTTPS URL, route handling and final sign-in. | Builder 3. |

## Final review

Member 4 should check the deployed site with the checklist, report any failing features to the relevant builder and retest corrections. Builder 3 should provide the verified live link. The whole team should review the final submission. Do not commit judges' passwords, secret keys or real environment files.
