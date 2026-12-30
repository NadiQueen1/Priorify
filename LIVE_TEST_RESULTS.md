# Priorify — Live Testing and Deployment Report

**Deployment Platform:** Joytree  
**Live URL:** https://priorify-i.joytree.site  
**Deployment Status:** Successful  
**Latest live acceptance review:** 30 December 2026

## 1. Deployment Summary

Priorify was successfully deployed to Joytree and is accessible through its live HTTPS URL.

The production build completed successfully, and the application loaded correctly after deployment.

The latest mobile sidebar visibility correction is deployed on the live site.

## 2. Backend and Supabase Live Validation

The backend was previously tested using two separate disposable test accounts.

| Test                                              | Result |
| ------------------------------------------------- | ------ |
| Registration and login with two separate accounts | PASS   |
| List creation, retrieval and renaming             | PASS   |
| Cross-account list access restrictions            | PASS   |
| Cross-account task creation restrictions          | PASS   |
| Task creation, editing and completion             | PASS   |
| Priority and due-date persistence                 | PASS   |
| Cross-account task access restrictions            | PASS   |
| Task deletion                                     | PASS   |
| List deletion and child-task cascade              | PASS   |
| Temporary test-record removal                     | PASS   |

These tests confirmed that the tested account-isolation restrictions worked as expected.

## 3. Latest Automated Testing

The latest local automated test run produced the following results:

- Tests passed: 17
- Tests failed: 0
- Tests skipped: 1

The skipped test was the optional live Supabase two-account isolation test. Its status in this automated run remains skipped.

## 4. Production Build

The latest production build was completed successfully using:

`npm run build`

- Vite compilation: PASS
- Production files generated: PASS
- Build errors: 0

A non-blocking bundle-size warning was reported because the JavaScript bundle exceeded 500 kB after minification.

## 5. Live Production Testing

The live HTTPS site was checked using an authorised user account and temporary test data.

| Test | Result |
| --- | --- |
| Homepage, registration, login and password recovery pages load | PASS |
| Valid login and logout | PASS |
| New-account registration (team-confirmed) | PASS |
| Invalid-login and duplicate-email feedback (team-confirmed) | PASS |
| Password recovery and reset (team-confirmed) | PASS |
| Session persists on refresh | PASS |
| Signed-out access to protected dashboard redirects to login | PASS |
| Create two separate lists, rename and switch between them | PASS |
| Cancel and confirm list deletion | PASS |
| Blank list and task names rejected with messages | PASS |
| Create and edit tasks, including priority and due date | PASS |
| Complete and reopen tasks; update open-task counts | PASS |
| Search and filter open/completed tasks | PASS |
| Guided task creation | PASS |
| Cancel and confirm task deletion | PASS |
| Lists and tasks remain after refreshing | PASS |
| Profile name save and persistence after refresh | PASS |
| Restore original profile and remove all temporary test data | PASS |
| Separate user and judges' accounts display their distinct lists | PASS |
| Completed item displays line-through while an open item does not | PASS |
| Judges' demo login and five mixed-status tasks (2 completed, 3 open) | PASS |
| Same profile, list names and open-task counts on desktop and phone (team-confirmed comparison) | PASS |

The final live authentication checks were confirmed by the team member: new account registration, valid and invalid login, duplicate-email handling, password recovery and reset, logout and session persistence all passed. These are team-reported live results; the earlier desktop login, logout, session persistence and route-protection results were directly observed.

The profile name is now saved using Supabase Auth instead of only in the browser. The same profile name, two list names and open-task counts (two open tasks in each list) were verified across phone and desktop through a team-confirmed comparison. The desktop result was observed directly and the mobile result was confirmed by the team member.

## 6. Mobile Sidebar Correction

A mobile navigation issue was identified where tapping the hamburger menu darkened the screen but did not display the sidebar.

The cause was a CSS rule that hid the sidebar on smaller screens.

The issue was corrected by changing the mobile CSS display rule.

The correction was:

- Tested locally and pushed to the main branch by the team.
- Verified in the CSS currently served by the deployed Joytree website.
- Retested on a mobile phone by a team member, who reported that the mobile sidebar issue was fixed and that mobile testing was completed.

**Commit:** `fb711a3`  
**Commit message:** `Fix mobile sidebar visibility`  
**BUG-001 status:** Resolved and retested (team-reported mobile result; live CSS independently confirmed).

## 7. Non-blocking Notes

- The optional automated live Supabase isolation test remains skipped in the latest automated test run.
- The non-blocking JavaScript bundle-size warning can be addressed through future performance optimisation.
- A fresh checkout by another developer has not been separately verified; run `npm ci`, `npm test` and `npm run build` when time permits.

## 8. Conclusion

Priorify has been successfully deployed to Joytree. The application has passed the recorded backend validation, automated testing and production checks.

The latest mobile sidebar correction has been committed, deployed and retested. The final team-reported authentication checks passed, and no unresolved blocking functional defect has been identified in the recorded acceptance tests. The judges' demonstration account has been verified on the live site.

**Submission readiness: Ready based on the recorded requirements checklist.** All four developers' assigned development, deployment and documented acceptance responsibilities are complete. Submission itself remains the team's responsibility.

**Deployment responsibility: Completed successfully.**

**Live application:** https://priorify-i.joytree.site
