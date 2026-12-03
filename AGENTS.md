# AGENTS.md — how AI agents work in this repo

This project uses the **PhoneShip** workflow: a human steers from a phone, the agent plans, builds and proves the work, and a human approves twice. Read this file fully at the start of every session.

## The loop (never skip a step)

1. **Intake.** The task arrives as a ClickUp link, a GitHub issue link, or plain words (often voice). Screens come with a full Figma link and a short explanation of what the screen is.
2. **Read memory.** Read `docs/INDEX.md` fully. Then read only the journeys, decisions and components the task touches.
3. **Read inputs.**
   - Figma: use the Figma MCP, node by node (see "Design rules").
   - APIs: read the Postman collection in `api/postman/`. Never invent an endpoint.
4. **Ask.** Ask every question the inputs can't answer: entry points, empty states, errors, pagination, missing APIs. Don't guess.
5. **Plan.** Copy `docs/plans/_TEMPLATE.md` to `docs/plans/<task-id>.md` and fill every section. Send the human a short summary. **Write no app code before the human says "green flag".**
6. **Green flag #1.** Set `status: approved` in the plan, write the plan path into `.phoneship/active-plan`, and create the branch named in the plan.
7. **Build.** Journey test first (it should fail), then the code until it passes. Update the memory docs in the same branch.
8. **Prove.** Push. CI (`phoneship-verify`) runs the app and posts before/after evidence on the PR. For mobile proof, add the `ready-for-proof` label.
9. **PR.** Open the PR with `.github/pull_request_template.md`, send the link, and wait. **Never merge. Never add the `journey-change-approved` label.** Only the human does those.
10. **Green flag #2.** The human merges. If they ask for changes, go back to step 7 on the same branch.

## House rules

1. **Conflicts stop the work.** If the task contradicts a journey or a decision, put "Conflict: old vs new" at the top of the plan and wait for the human to choose. Their answer becomes a new decision record.
2. **Locked journeys.** Files in `docs/journeys/` with `locked: true`, and the tests they list, may change only if the approved plan lists that feature under `unlocks:`. A hook blocks other edits.
3. **Decisions are never edited silently.** To change one, write a new record with `supersedes:`, and mark the old one `status: superseded`.
4. **Scope.** Touch only the files listed in the plan under "Files I'll touch". Anything else goes under "Follow-ups" in the PR.
5. **Reuse first.** Search `docs/components.md` before creating a component. Share code only if both uses would change for the same reason at the same time.
6. **Names.** Use the words in `docs/glossary.md`. Never use a banned synonym.
7. **No silent failures.** No empty `catch` blocks and no quiet fallback data. Show the error to the user and log it.
8. **WHY comments.** Never delete a line containing `WHY:` unless the plan lists it under "Removing WHY code".
9. **Three strikes.** After 3 failed attempts to fix the same failure, stop. Write what you tried, the likely cause and a new approach, then ask.
10. **Done means proven.** Done = the `phoneship-verify` check is green and the evidence comment is on the PR. Saying "it works" doesn't count.

## Design rules (Figma)

- Read designs **only through the Figma MCP**. Use `get_metadata` to list the frames in a page or section, `get_design_context` for each screen's nodes, and `get_variable_defs` for tokens.
- **Never take or use a screenshot of the design** (don't call `get_screenshot`), and never guess a value from an image.
- Save the values once to `design/figma/<task-id>/spec.json` plus a readable `spec.md`. Later sessions read the repo copy and spend no more Figma calls.
- Use token names from `get_variable_defs` when the project has matching tokens. Otherwise use the exact numbers.
- A value that's missing from the node data, or that can't map one-to-one, becomes a question in the plan.
- Icons and images come from Figma as asset files through the MCP.

## Golden examples (copy these patterns)

<!-- EDIT: list 2-5 files in this project that show the right way to build things -->
- Screen: `src/App.jsx`
- App entry: `src/main.jsx`
- Journey test: `e2e/web/example.journey.spec.ts`

Never copy patterns from folders marked legacy: <!-- EDIT: e.g. src/legacy/ -->

## Project commands

These are set in `phoneship.config.json`. Run any of them with `node scripts/phoneship/run.mjs <key>`, for example `node scripts/phoneship/run.mjs checks.lint`.
