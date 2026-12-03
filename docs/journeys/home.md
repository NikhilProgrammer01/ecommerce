---
feature: home
locked: false
owner: "@NikhilProgrammer01"
entry: [home]
paths: [src/App.jsx, src/components/**, src/api/**, src/hooks/**, src/styles/**]
components: [TopBar, NavBar, SearchBox, Hero, FeaturedProducts, LatestProducts, Services, ProductCard, SectionHeading, SectionState, SliderDots]
tests: [e2e/web/home.journey.spec.ts]
decisions: ["0001", "0002"]
---
# Journey: home

Home page, sections 1–6 of Figma 87:622 (plan: docs/plans/home-page.md). Sections 7–15 come in a later PR.

**Happy path:** Open `/` → top bar (contact, language, currency, Login, Wishlist and cart counts) → nav (logo, menu, search) → hero slider (dots switch slides) → Featured Products (4 cards) → Latest Products (tabs switch the 6 cards) → What Shopex Offer (4 cards). Typing in search shows suggestions.

**Unhappy paths (each needs a test):**
- Section API fails: "Couldn't load …" + Retry; Retry loads it; other sections still show (`?mockFail=<section>` with mocks).
- Search with no matches: "No results".
- Phone width: menu behind the Menu button, no sideways scroll.
- Slow API: each section shows a loading placeholder (not tested; covered by the 250ms mock delay).
