---
feature: feature-name
locked: true
owner: "@you"
entry: [screen-a, screen-b]
paths: [src/features/feature-name/**]
components: [ComponentA, ComponentB]
tests: [e2e/web/feature-name.journey.spec.ts, .maestro/feature-name.yaml]
decisions: []
---
# Journey: feature name

**Happy path:** Screen A → tap X → Screen B shows the same id, total and items.

**Unhappy paths (each needs a test):**
- Empty: no data yet
- Offline
- Slow network: spinner, never a blank screen
- Server error: message + retry
- Logged out: goes to login, then back here
- Back button and double tap
- Long text: 60-character names don't break the layout
