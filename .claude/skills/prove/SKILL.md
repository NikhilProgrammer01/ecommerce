---
name: prove
description: Build an approved PhoneShip plan and prove it on a running app. Journey tests first, push, read the phoneship-verify results, fix with at most 3 attempts per failure. Use after green flag #1.
---

# Build and prove

1. **Tests first:** write or extend the journey tests (web in `e2e/web/`, mobile in `.maestro/`) for the happy path and every unhappy path in the plan. They should fail on the current code.
2. **Build** in small commits, touching only the plan's files. Update the memory in the same branch: journey file, `docs/INDEX.md`, any new decision, and `node scripts/phoneship/components.mjs`.
3. **Quick local check** (if the session can run them): `node scripts/phoneship/run.mjs checks.lint`, `checks.typecheck`, `checks.unit`. Web: `node scripts/phoneship/run.mjs web.build`, then `web.e2e`.
4. **Push** the branch, then open a draft PR with the `open-pr` skill. CI runs on every push.
5. **Mobile proof:** when the change is ready, add the label: `gh pr edit <n> --add-label ready-for-proof`.
6. **Read the results:** `gh pr checks <n> --watch`. If a job fails: `gh run view <run-id> --log-failed`.
7. **Three strikes:** after 3 failed fixes of the same failure, stop. Write in the PR what you tried, the likely cause and a new approach, and ask the human.
8. **Done** only when the `phoneship-verify` check is green and the evidence comment shows the after state for every journey in the plan.
