---
id: "0002"
title: Mock API layer until the backend is deployed
status: accepted
date: 2026-12-03
asked-by: "@NikhilProgrammer01"
supersedes: []
superseded-by: ""
---
# 0002 — Mock API layer until the backend is deployed

**Context:** The home page needs the endpoints in `api/home-page-apis.md`, but the backend isn't deployed yet.

**Decision:** Components only call functions in `src/api/endpoints.js` (one per endpoint, same paths, params and `{ success, message, data }` envelope). `src/api/client.js` sends them to `VITE_API_BASE_URL` when it is set; otherwise `src/api/mocks/` answers with the doc's data after a 250ms delay. `?mockFail=<section>` makes one mock call fail, for testing errors.

**Why:** Frontend work can start now, and switching to the real backend is one environment variable with no component changes.

**Consequences:** New endpoints get a function in `endpoints.js` and a mock route in `mocks/index.js`. Mock images use Figma assets from `src/assets/`; the real API returns CDN URLs in the same fields. Keep the mocks in step with the API doc until the backend is live.
