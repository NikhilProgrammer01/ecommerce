---
id: dark-theme
task: Spoken request — "on top header add switch of dark theme for making website dark"
branch: feat/dark-theme
status: approved
unlocks: []
supersedes: []
---
# Plan: Dark theme switch in the top bar

## 1. User story
As a shopper, I want a switch in the top bar that turns the whole website dark, so that it's easier on my eyes at night.

## 2. Journey
Happy path: Open `/` → the top bar shows a theme switch (sun/moon, labelled "Dark theme") → tap it → the whole page turns dark (page, nav, cards, text, search popup) → reload → it stays dark → tap again → back to light.
Unhappy paths:
- First visit with the phone/computer set to dark mode → the site starts dark (until the shopper picks).
- Storage blocked (private mode) → the switch still works for this visit, no error shown, a warning logged.
- No flash of the light theme while a dark page loads.
- Phone width: the switch fits in the top bar (icon only), no sideways scroll.

## 3. Docs I read
- docs/INDEX.md, docs/journeys/home.md, docs/decisions/0001, 0002, docs/components.md, docs/glossary.md
- design/figma/home-page/spec.md (tokens). Figma has **no dark design**, so the dark colours are a question below.

## 4. Reuse
Searched for: theme / colour handling. Found: every colour already goes through CSS variables in `src/styles/tokens.css`, except 5 hard-coded values (hero bg + title, error box, loading shimmer, service text).
Reusing: the token system. Dark theme = a `[data-theme='dark']` block that overrides the token values.
New: `ThemeToggle` component, `useTheme` hook, a tiny inline script in `index.html` (applies the saved theme before the page paints, so there's no flash).

## 5. Who else is affected
- `home` (paths `src/components/**`, `src/styles/**`): top bar gets the switch; colours of every section change only in dark mode. Light mode must look exactly as now — the home journey test re-runs unchanged.
- `example` (locked): only checks the page shows; unaffected.

## 6. Conflicts / pushback
None. Light theme stays the default look from Figma.

## 7. Assumptions + questions
Questions — **answered: the human chose the recommended option for all three** (palette below, light photo boxes, follow the device then remember):
1. **Dark colours.** Figma has no dark version. OK to use this palette, built from the existing tokens? **(recommended)**
   - page background `#0D0E2B` (very dark navy), cards / nav / search `#161838`, hero `#1C1A3D`
   - headings and text `#EEEFFB`, secondary text `#8A8FB9` (same as now), borders `#2A2C55`
   - pink `#FB2E86`, violet top bar `#7E33E0`, green "View Details" stay the same
   Or send a Figma dark design / your own colours.
2. **Product photos.** The chair photos have light backgrounds. Keep the photo boxes light grey in dark mode (photos look right, cards stand out), or make them dark too (photos get a visible light box)? **Recommend: keep them light grey (`#E4E5F1`).**
3. **First visit:** follow the device's dark/light setting, then remember the shopper's choice? **(recommended)** Or always start light?

Assumptions:
- Switch sits at the right end of the top bar, after the cart: a small toggle with sun/moon icon. Desktop shows "Dark" label; phone shows icon only. It's a real switch (`role="switch"`, `aria-checked`), keyboard and screen-reader friendly.
- The sun/moon icons are simple inline SVGs drawn for this (Figma has no theme switch).
- Choice saved in `localStorage` (`theme` = `dark` | `light`); no API (none exists for it).
- Smooth colour change (0.2s), turned off for users who prefer reduced motion.
- The purple top bar and pink buttons stay as they are in both themes (brand colours).

## 8. Files I'll touch
- `index.html` (inline theme script, `color-scheme` meta)
- `src/styles/tokens.css`
- `src/styles/base.css`
- `src/theme/**` (`useTheme` hook)
- `src/components/TopBar/**` (switch placement)
- `src/components/ThemeToggle/**` (new)
- `src/components/Hero/Hero.css`
- `src/components/Hero/Hero.jsx` (added during the build: slide colour passed as a CSS variable so dark mode can override it)
- `src/components/Services/Services.css`
- `src/components/shared/shared.css`
- `src/components/shared/ProductCard.css`
- `src/components/NavBar/NavBar.css`
- `e2e/web/dark-theme.journey.spec.ts` (new)
- `docs/journeys/dark-theme.md` (new)
- `docs/INDEX.md`
- `docs/components.md` (regenerated)
- `docs/decisions/0003-dark-theme.md`
- `docs/plans/dark-theme.md`
- `.phoneship/active-plan`

## 9. Proof plan
Web: `e2e/web/dark-theme.journey.spec.ts` on the phone project:
- happy: switch is visible in the top bar → tap → `html[data-theme=dark]`, page background is dark, heading text is light, switch is `aria-checked=true` → reload → still dark → tap → light again.
- unhappy: device set to dark (`colorScheme: 'dark'`) on first visit → starts dark; no sideways scroll on phone.
- desktop: switch shows the "Dark" label.
The existing `home` journey must still pass unchanged (light mode). CI posts before/after screenshots + GIFs.
Android: n/a.

## 10. Decisions to record
- 0003 — Dark theme: token overrides under `[data-theme='dark']`, choice saved in localStorage, device setting on first visit; colours as approved in question 1.

## Removing WHY code
None.
