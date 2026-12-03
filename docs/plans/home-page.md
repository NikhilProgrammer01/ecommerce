---
id: home-page
task: Figma 87:622 (Home Page) sections 1–6 + api/home-page-apis.md
branch: feat/home-page
status: approved
unlocks: []
supersedes: []
---
# Plan: Home page, sections 1–6, with mock APIs (mobile responsive)

## 1. User story
As a shopper, I want the top of the home page (top bar, navigation, hero, Featured Products, Latest Products, What Shopex Offer) to work on my phone and desktop, so that I can start browsing the store.

## 2. Journey
Happy path: Open `/` → top bar (email, phone, language, currency, Login, Wishlist, cart) → nav (Hekto logo, menu, search) → hero slider → Featured Products (4 cards) → Latest Products (tabs + 6 cards) → What Shopex Offer (4 cards). Clicking another Latest Products tab loads that tab's products. Clicking a hero dot shows that slide. Typing in search shows suggestions.
Unhappy paths:
- A section's API fails → that section shows "Couldn't load …" with a Retry button; other sections still show.
- Slow API → each section shows a loading placeholder of the same size.
- Search with no matches → "No results".
- Phone width (390px) → menu collapses behind a menu button, grids drop to 1–2 columns, no sideways scrolling.

## 3. Docs I read
- docs/INDEX.md, docs/journeys/counter.md, docs/journeys/example.md, docs/components.md (empty), docs/glossary.md
- api/home-page-apis.md §1–6 (the endpoints these sections use)
- design/figma/home-page/spec.md §1–6 (Figma MCP, all values for these sections)

## 4. Reuse
Searched for: components in `docs/components.md` and `src/`. Found: nothing (only the counter starter).
New (and why): all of it, there is no UI yet. Shared pieces used by 2+ sections: `SectionHeading`, `ProductCard` (featured variant + latest variant), `SliderDots`, `SectionState` (loading / error + Retry), `Icon` (wraps the saved SVGs).

## 5. Who else is affected
- `counter` (paths `src/App.jsx`): removed, as you approved.
- `example` (locked, test only checks the page body is visible): still passes, no change.

## 6. Conflicts / pushback
- Old: the home screen is the "Click me" counter. New: the home screen is the Figma home page. **You chose: remove the counter.** Recorded as decision 0001.

## 7. Assumptions + questions
No open questions. Assumptions (tell me if any are wrong):
- **Scope:** sections 1–6 only. Sections 7–15 (Unique Features, Trending, Discount Item, promo banners, Top Categories, newsletter, brands, blog, footer) come in a second PR after the Figma limit resets.
- **Service icons (section 6):** their Figma icons weren't read before the limit. The cards use the `icon` URL from the mock API (the doc's `placehold.co` placeholders) until the next PR swaps in the Figma icons.
- **Mock layer:** `src/api/` has one function per endpoint, same paths, params and `{ success, message, data }` envelope as the doc: `GET /config/announcement-bar`, `GET /navigation/menu`, `GET /search/suggestions`, `GET /cart/summary`, `GET /home/hero-banners`, `GET /products/featured`, `GET /products/latest`, `GET /home/services`. Mocks return the doc's data after a short delay. Setting `VITE_API_BASE_URL` switches every call to the real backend; components don't change. The `GET /home` aggregate waits for the next PR.
- **Images:** mocks point at the Figma assets saved in the repo (hero sofa and lamp, product chairs) instead of `picsum.photos`, so the page matches the design and works offline. Same field names, so real API URLs drop straight in.
- **Styling:** plain CSS with CSS variables for the Figma tokens. No Tailwind, no UI library. Fonts Josefin Sans + Lato via `@fontsource` packages.
- **Breakpoints:** desktop container 1170px (as in Figma). ≤1024px: cards 2–3 per row, hero image shrinks. ≤640px: top bar shows only icons + key links, hamburger menu, hero image stacks under the text, Featured 2 per row, Latest 1–2 per row, services 1 per row.
- **Hover states:** the Figma hover look (blue Featured card, "View Details", cart/heart/zoom icons, "Sale" badge on Latest) shows on hover and keyboard focus. On touch screens the icons stay visible.
- **Links:** menu, Login, Wishlist and "Shop Now" use the URLs from the API. Those pages don't exist yet, and no router is added in this PR.
- **Error testing:** a `?mockFail=<section>` query param makes one mock fail, only when mocks are on. Used by the journey test for the Retry path.

## 8. Files I'll touch
- `index.html`
- `src/main.jsx`
- `src/App.jsx`
- `src/styles/**` (tokens, base, layout)
- `src/api/**` (client, endpoints, mock data)
- `src/components/**` (TopBar, NavBar, Hero, FeaturedProducts, LatestProducts, Services, shared pieces)
- `src/assets/**` (copied from `design/figma/home-page/assets/`)
- `src/hooks/**` (added during the build: `useApi` loading/error hook shared by every section)
- `src/utils/**` (added during the build: `formatPrice`)
- `package.json`
- `package-lock.json` (`@fontsource/josefin-sans`, `@fontsource/lato`)
- `.env.example` (`VITE_API_BASE_URL=`)
- `e2e/web/home.journey.spec.ts` (new)
- `e2e/web/counter.journey.spec.ts` (deleted)
- `docs/journeys/home.md` (new)
- `docs/journeys/counter.md` (deleted)
- `docs/INDEX.md`
- `docs/components.md` (regenerated)
- `docs/decisions/0001-home-page-replaces-counter.md`
- `docs/decisions/0002-mock-api-layer.md`
- `docs/plans/home-page.md`
- `.phoneship/active-plan`
- `api/home-page-apis.md` (the API doc you sent)

## 9. Proof plan
Web: `e2e/web/home.journey.spec.ts` on the phone project (Pixel 7):
- happy: every section 1–6 shows its mock content; switching to "Best Seller" changes the products; hero dot 2 shows slide 2; search "chair" shows suggestions; no sideways scroll.
- unhappy: `?mockFail=featured` shows the error and Retry brings the cards back; search with no matches shows "No results".
- desktop check (1280px): menu links visible, Featured shows 4 per row.
CI (`phoneship-verify`) posts before/after screenshots + GIFs on the PR.
Android: n/a (web only).

## 10. Decisions to record
- 0001 — The home page replaces the "Click me" counter (human approved).
- 0002 — Mock API layer in `src/api/`, matching api/home-page-apis.md; mocks until `VITE_API_BASE_URL` is set.

## Removing WHY code
None.
