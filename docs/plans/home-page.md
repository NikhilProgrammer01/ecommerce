---
id: home-page
task: Figma 87:622 (Home Page) + api/home-page-apis.md
branch: feat/home-page
status: draft
unlocks: []
supersedes: []
---
# Plan: Home page with mock APIs (mobile responsive)

## 1. User story
As a shopper, I want a home page that shows the store's banners, products, categories and blog, so that I can browse and find something to buy. It must work on phones as well as desktops.

## 2. Journey
Happy path: Open `/` → top bar, nav, hero slider, Featured Products, Latest Products (tabs), What Shopex Offer, Unique Features, Trending, Discount Item (tabs), Top Categories, Newsletter, brands, Latest Blog, footer all show with mock data → switching a Latest Products or Discount Item tab loads that tab's items → subscribing to the newsletter with a valid email shows a success message.
Unhappy paths:
- A section's API fails → that section shows an error message with a Retry button; the rest of the page still works.
- Slow API → each section shows a loading placeholder.
- Newsletter: invalid email → inline error; already subscribed (409) → "This email is already subscribed".
- Phone width (≈390px) → nav collapses into a menu button, grids drop to 1–2 columns, nothing scrolls sideways.

## 3. Docs I read
- docs/INDEX.md, docs/journeys/counter.md, docs/journeys/example.md, docs/components.md (empty), docs/glossary.md
- api/home-page-apis.md (from the human; 16 section endpoints + optional `GET /home`)
- design/figma/home-page/spec.md (Figma MCP; sections 1–6 fully read, 7–15 blocked by the Figma Starter plan limit)

## 4. Reuse
Searched for: components in `docs/components.md`, `src/`. Found: nothing (the app is only the counter starter).
New (and why): everything below; there is no UI kit yet. Shared `ProductCard`, `SectionHeading`, `Tabs`, `SliderDots`, `SectionState` (loading/error) because 4+ sections use each.

## 5. Who else is affected
- `counter` (paths `src/App.jsx`): the home page replaces the "Click me" counter. Its journey + test are removed (not locked).
- `example` (locked; test only checks the page body is visible): still passes, no change.

## 6. Conflicts / pushback
- **Conflict: old vs new.** Old: the home screen is a "Click me" counter (`counter` journey). New: the home screen is the Figma home page. Plan: remove the counter (journey doc, test, INDEX row). Needs your OK.
- **Figma limit.** The Figma MCP call limit on the Starter plan ran out after 6 of 15 sections. Rules say no guessing from images, so sections 7–15 need a choice (question 1).

## 7. Assumptions + questions
Questions (block the build):
1. Sections 7–15 (Unique Features, Trending, Discount Item, Promo banners, Top Categories, Newsletter, Brands, Blog, Footer) and the 4 service icons couldn't be read from Figma. Choose one:
   a. Build them now from the API doc + the tokens already read (colours, fonts, card shadow), layout from Figma metadata sizes, using API placeholder images; mark them "to match Figma" and polish in a follow-up when Figma calls are available. **(recommended)**
   b. Build only sections 1–6 now; the rest in a second PR after the Figma limit resets or a Dev seat is added.
   c. Wait until Figma is available again before starting.
2. OK to remove the "Click me" counter and its journey (see Conflict)?

Assumptions (tell me if any are wrong):
- Mock layer: `src/api/` has one function per endpoint in the API doc (same paths, params and response envelope). Mocks return the doc's JSON after a short delay. Set `VITE_API_BASE_URL` (e.g. `https://api.hekto.com/api/v1`) to call the real backend instead; no component changes needed. `GET /home` aggregate is mocked too and used for first paint; tabs call their own endpoints.
- Images: mocks use the Figma assets saved in the repo where Figma has them (hero, product chairs); other sections use the doc's `picsum.photos` / `placehold.co` URLs.
- Styling: plain CSS with CSS variables for the Figma tokens; no Tailwind, no UI library. Fonts Josefin Sans + Lato self-hosted via `@fontsource` packages.
- Breakpoints: desktop container 1170px; ≤1024px tablet (2–3 columns); ≤640px phone (1–2 columns, hamburger nav, hero image stacks under the text).
- Interactive: hero slider (dots + auto-advance off), Latest Products tabs, Discount Item tabs, newsletter form, search box with typeahead from `GET /search/suggestions`, cart/wishlist badges from `GET /cart/summary` (guest). Nav links point to the paths in the menu API; those pages don't exist yet (no router added).
- Product card hover states (blue card, View Details, icons) from Figma are desktop hover only; on phones the icons are always visible on Featured cards.

## 8. Files I'll touch
- `src/App.jsx`, `src/main.jsx`, `index.html`
- `src/styles/**` (tokens, base, responsive)
- `src/api/**` (client, endpoints, mock data)
- `src/components/**` (one folder per section + shared components)
- `src/assets/**` (assets copied from `design/figma/home-page/assets/`)
- `package.json`, `package-lock.json` (`@fontsource/josefin-sans`, `@fontsource/lato`)
- `e2e/web/home.journey.spec.ts` (new), remove `e2e/web/counter.journey.spec.ts`
- `docs/journeys/home.md` (new), remove `docs/journeys/counter.md`, `docs/INDEX.md`, `docs/components.md` (regenerated), `docs/decisions/0001-mock-api-layer.md`
- `.env.example` (`VITE_API_BASE_URL=`)
- `design/figma/home-page/**`, `api/home-page-apis.md`

## 9. Proof plan
Web: `e2e/web/home.journey.spec.ts` on the Pixel 7 project (phone) — happy path walks every section and switches both tabs; unhappy paths: newsletter invalid email, newsletter already subscribed, one section API failing shows Retry (mock failure toggled by a query param `?mockFail=<section>` in dev/preview builds only). One extra desktop-width check for the nav and grids. CI posts before/after screenshots + GIFs.
Android: n/a (web only).

## 10. Decisions to record
- 0001 — Mock API layer: frontend talks to `src/api/` functions that match api/home-page-apis.md; mocks until `VITE_API_BASE_URL` is set.
- (If you choose 1a) 0002 — Sections 7–15 built without Figma values; follow-up to match Figma.

## Removing WHY code
None.
