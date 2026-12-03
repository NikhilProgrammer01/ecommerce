---
id: "0001"
title: The home page replaces the "Click me" counter
status: accepted
date: 2026-12-03
asked-by: "@NikhilProgrammer01"
supersedes: []
superseded-by: ""
---
# 0001 — The home page replaces the "Click me" counter

**Context:** The app started as a starter with one "Click me" counter button (journey `counter`). The Figma home page (87:622) is now being built at `/`.

**Decision:** Remove the counter, its journey doc and its test. `/` is the home page.

**Why:** The human asked for it: "remove the click me counter. We don't want that."

**Consequences:** `docs/journeys/counter.md` and `e2e/web/counter.journey.spec.ts` are deleted. The `home` journey covers `/`.
