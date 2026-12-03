---
id: "0003"
title: Dark theme with a switch in the top bar
status: accepted
date: 2026-12-03
asked-by: "@NikhilProgrammer01"
supersedes: []
superseded-by: ""
---
# 0003 — Dark theme with a switch in the top bar

**Context:** The human asked for a switch in the top bar that makes the website dark. Figma has no dark design.

**Decision:**
- `<html data-theme="light|dark">` holds the theme. `:root[data-theme='dark']` in `src/styles/tokens.css` overrides the colour tokens; components only use tokens.
- Dark palette (approved): page `#0D0E2B`, cards/nav/search `#161838`, hero `#1C1A3D`, text `#EEEFFB`, secondary text `#8A8FB9`, borders `#2A2C55`. Pink, violet top bar and green stay the same.
- Product photo boxes stay light grey (`#E4E5F1`) in dark mode, because the photos have light backgrounds.
- First visit follows the device setting; the shopper's choice is saved in `localStorage` (`theme`) and wins after that.
- `index.html` sets the theme before the page paints (no flash); `src/theme/useTheme.js` changes it.

**Why:** The human picked the recommended option for all three questions (palette, light photo boxes, follow the device then remember).

**Consequences:** New colours go in `tokens.css` with a dark value too; don't hard-code colours in components. `--white` means "white text on brand colours"; use `--surface` / `--page-bg` for backgrounds. When Figma gets a dark design, replace these values with a new decision that supersedes this one.
