# Priorify backend — live validation

Source branch: supabase-auth, commit d338f46, plus the continuation changes.

## Result

- Registration and login with two separate disposable test accounts — PASS
- List creation, retrieval and renaming — PASS
- Each account cannot read, rename or delete the other account's lists — PASS
- Cross-account task creation in another user's list — BLOCKED
- Task creation, editing, completion, priority and due-date persistence — PASS
- Each account cannot read, edit or delete the other account's tasks — PASS
- Task deletion — PASS
- List deletion and cascade of its child tasks — PASS
- Temporary test records removed — PASS
- Offline suite: 14 passed, zero failed; one opt-in live security test skipped by default.
- Vite production build with existing project configuration — PASS (non-blocking bundle-size warning).

## Integration correction

The existing project's tasks table does not grant permission to insert is_done explicitly. It defaults to false. The corrected service omits this field on INSERT, but uses it when updating completion. The frontend still gets completed: false for a new task. The actual project's priority field has already been added; no new database migration is required for this package.

## Remaining

At the time of these tests, the live browser walkthrough, optional email recovery and deployment were not yet verified. The backend changes were subsequently merged. See TEST_CHECKLIST.md for the latest validation work and checks still needed.

Temporary test records were removed. The project owner can remove the disposable user accounts from the Authentication dashboard.
