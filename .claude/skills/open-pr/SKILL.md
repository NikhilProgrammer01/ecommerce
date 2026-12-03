---
name: open-pr
description: Open or update the human-readable PhoneShip pull request from the PR template, link the plan, and send the link to the human. Use when pushing a PhoneShip task branch.
---

# Open the PR

1. Fill `.github/pull_request_template.md` in plain language. Story first, no jargon.
2. The first line of the body must be `Plan: docs/plans/<task-id>.md` (the guards use it).
3. Create it as a draft: `gh pr create --draft --title "<task-id>: <short title>" --body-file <file>`.
4. Keep it a draft until the `phoneship-verify` check is green and the evidence comment is there. Then `gh pr ready <n>`.
5. If the task came from ClickUp, comment the PR link on the task with the ClickUp MCP.
6. Send the human the PR link and a 3-line summary: what changed, what was proven, and anything to look at.
7. **Never merge, and never add the `journey-change-approved` label.** If the human asks for changes, fix them on the same branch and push again.
