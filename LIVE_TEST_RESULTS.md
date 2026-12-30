# Priorify — Live Testing and Deployment Report

**Deployment Platform:** Joytree  
**Live URL:** https://priorify-i.joytree.site  
**Deployment Status:** Successful

## 1. Deployment Summary

Priorify was successfully deployed to Joytree and is accessible through its live HTTPS URL.

The production build completed successfully, and the application loaded correctly after deployment.

The latest mobile sidebar visibility correction was also included in the updated project package.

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

The deployed application was tested to confirm that its functionality works outside the local development environment.

- Website loads successfully.
- User login works.
- Incorrect email and password checks work.
- Application functionality tested against the local checks works in production.

## 6. Mobile Sidebar Correction

A mobile navigation issue was identified where tapping the hamburger menu darkened the screen but did not display the sidebar.

The cause was a CSS rule that hid the sidebar on smaller screens.

The issue was corrected by changing the mobile CSS display rule.

The correction was:

- Tested locally.
- Committed to GitHub.
- Pushed successfully to the main branch.

**Commit:** `fb711a3`  
**Commit message:** `Fix mobile sidebar visibility`

## 7. Outstanding Verification

- The optional automated live Supabase isolation test remains skipped in the latest automated test run.
- The non-blocking JavaScript bundle-size warning can be addressed through future performance optimisation.
- The latest mobile sidebar correction should receive a final live-device check after deployment.

## 8. Conclusion

Priorify has been successfully deployed to Joytree. The application has passed the recorded backend validation, automated testing and production checks.

The latest mobile sidebar correction has also been committed and pushed to the team's GitHub repository.

**Deployment responsibility: Completed successfully.**

**Live application:** https://priorify-i.joytree.site
