---
feature: dark-theme
locked: false
owner: "@NikhilProgrammer01"
entry: [home]
paths: [src/theme/**, src/components/ThemeToggle/**, src/styles/tokens.css, index.html]
components: [ThemeToggle]
tests: [e2e/web/dark-theme.journey.spec.ts]
decisions: ["0003"]
---
# Journey: dark theme

Plan: docs/plans/dark-theme.md

**Happy path:** Open `/` → top bar shows the "Dark theme" switch (label "Dark" on desktop, icon only on phones) → tap → the whole site turns dark → reload → still dark → tap → light again.

**Unhappy paths (each needs a test):**
- First visit with the device in dark mode → starts dark; after the shopper picks light, light wins on reload.
- Storage blocked (private mode) → switch works for this visit, warning logged (not tested: Playwright can't block storage simply).
- No flash of light theme on load (inline script in `index.html`).
- Phone width: switch fits, no sideways scroll.
