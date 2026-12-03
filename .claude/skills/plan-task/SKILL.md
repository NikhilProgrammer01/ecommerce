---
name: plan-task
description: Start a PhoneShip task from a ClickUp link, GitHub issue or spoken request. Reads memory, Figma (MCP, node by node) and Postman, asks questions, writes the plan, and waits for "green flag". Use at the start of every feature, bug or changed-decision task.
---

# Plan a task (ends at green flag #1)

1. **Get the task.**
   - ClickUp link: read it with the ClickUp MCP (task, checklist, comments, attachments).
   - GitHub issue: `gh issue view <n> --comments`.
   - Spoken: use the human's words as written.
   Pick a short task id (ClickUp id or issue number).
2. **Classify it:** feature, bug or changed decision.
   - Bug: the plan must start with how to reproduce it. If you can't reproduce it, ask for more detail.
   - Changed decision: open the plan with "Conflict: old vs new".
3. **Read memory:** `docs/INDEX.md` fully, then only the touched journeys, decisions and `docs/components.md`.
4. **Read the design (only if there are screens):**
   - Parse each Figma link for fileKey and node-id (`-` becomes `:` in the node id).
   - Page or section link: `get_metadata` to list the frames.
   - Each frame: `get_design_context`. Tokens: `get_variable_defs`.
   - Don't call `get_screenshot`, and don't infer values from images.
   - Save to `design/figma/<task-id>/spec.json` and `spec.md` (each screen → nodes → layout, gap, padding, size, text, font family/size/weight/line-height/letter-spacing, colours, radius, border, shadow, token names).
5. **Read the APIs:** the Postman collection in `api/postman/`. List each endpoint the screens need. Missing endpoint = a question.
6. **Ask** every open question in one message, and wait for the answers.
7. **Write the plan:** copy `docs/plans/_TEMPLATE.md` to `docs/plans/<task-id>.md` and fill all sections. "Files I'll touch" must be specific (paths or globs).
8. **Send the human** a summary of at most 10 lines: the story, the journey, the reuse, any conflicts, the files, and the proof. End with: "Reply green flag to start, or tell me what to change."
9. **On "green flag":** set `status: approved`, write the plan path into `.phoneship/active-plan`, create the branch from the plan's `branch:`, and commit the plan and the design spec. Then follow the `prove` skill.
