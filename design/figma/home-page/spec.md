# Home page — Figma spec (node 87:622, frame 1920 × 8032)

Source: Figma file `hyZMuzUtHdo9k4WVYBikx4`, read with the Figma MCP (`get_metadata`, `get_design_context`, `get_variable_defs`). No screenshots.
Assets are in `assets/` (downloaded from the MCP). Content container: x 375 → 1545 (≈1170px wide).

## Tokens (get_variable_defs)
| Token | Value |
|---|---|
| violet | #7E33E0 |
| white | #FFFFFF |
| Accent / pink | #FB2E86 |
| sub text color | #8A8FB9 |
| bg shade | #EEEFFB |
| section hover | #2F1AC4 |
| Text | #151875 |
| shadow | drop 0 8 40 0 #31208A0D |
| list titles | Josefin Sans 600 22 / 100% |
| paragraph text | Lato 400 16 / 100% |
| caption title | Josefin Sans 700 42 / 100% |
| price cut | Josefin Sans 400 12 / 100% |
| Caption | Josefin Sans 400 14 / 100% |
| button text | Josefin Sans 600 16 / 100% |
Other colours seen: nav text #0D0E43, hero bg #F2F0FF, card image bg #F6F7FB, view-details green #08D15F, swatches #05E6B7 #F701A8 #00009D, topbar text #F1F1F1, search border #E7E6EF.

## 1. Heading bar (79:1232) — 1920 × 44
- bg violet #7E33E0. Text Josefin Sans 600 16, #F1F1F1.
- Left (from x≈377): envelope icon 16 + "mhhasanul@gmail.com"; phone icon 16 + "(12345)67890" (x≈622).
- Right (from x≈1192): "English" + chevron, "USD" + chevron, "Login" + user icon, "Wishlist" + heart icon, cart icon (24).
- Assets: topbar-envelope, topbar-phone, chevron-down-white, topbar-user, topbar-heart, topbar-cart.

## 2. Nav bar (79:1399) — 1177 × 40, at x 371, y 63
- Logo "Hekto" Josefin Sans 700 34, #0D0E43.
- Menu (Lato 400 16 / 20, #0D0E43): Home (active, #FB2E86, with pink chevron-down), Pages, Products, Blog, Shop, Contact. Menu starts at x≈186 inside, ≈24–50px gaps.
- Search: input 317 × 40 (border 2 #E7E6EF), pink #FB2E86 button 51 × 40 with search icon (24).
- Assets: chevron-down-pink, search.

## 3. Hero / promotional (64:676) — 1920 × 764, bg #F2F0FF
- Hanging lamp image top-left: 387 × 387 at x 70, y 0 (hero-lamp.png).
- Small pink dot 15 × 15 at x 184, y 503 (hero-dot.svg).
- Eyebrow "Best Furniture For Your Castle...." Lato 700 16 / 28, #FB2E86, at x 378, y 203.
- Title "New Furniture Collection / Trends in 2020" Josefin Sans 700 53 / 132%, ls 0.795px, #000, width 644.
- Text Lato 700 16 / 28, #8A8FB9, width 559.
- Button "Shop Now": 163 × 50, #FB2E86, radius 2, Josefin Sans 600 17, ls 0.34, white.
- Right: circles group 706 × 689 (hero-circles.svg), sofa image 629 × 629 (hero-sofa.png), badge 137 × 138 (hero-badge.svg) with "50% / off" Josefin Sans 700 35 / 107% white, at top-right.
- Slider dots (64:631) centred at bottom (y≈696): three 10 × 10 squares rotated 45°, first filled #FB2E86, others 1px border #FB2E86, 26px apart.

## 4. Featured Products — heading 79:1593 + 4 cards (77:548, 77:522 hover, 77:584, 77:620)
- Heading "Featured Products" caption title (Josefin Sans 700 42), #1A0B5B-ish → use Text #151875 (to confirm with heading node).
- Card 270 × 361: bg white, shadow 0 0 25 rgba(0,0,0,.1). Image area top 236px bg #F6F7FB, image ≈ 178 × 178 centred.
- Name Lato 700 18, #FB2E86 (centered, y≈251). Swatches 14 × 4 radius 10: #05E6B7 #F701A8 #00009D (6px gap). "Code - Y523201" Josefin Sans 400 14 #151875. Price Lato 400 14 #151875.
- Hover (77:522): card bg #2F1AC4, image area #F7F7F7, text white, swatch 3 #FFEAC1; "View Details" button 94 × 29 #08D15F radius 2, Josefin Sans 500 12 white, centred over image bottom; top-left icons: cart in circle (card-icon-circle + card-cart), heart, zoom (card-heart, card-zoom).
- Slider indicator (79:1592) under the cards: 91 × 4 bar group.
- Assets: featured-chair.png (normal), featured-hover-chair.png (hover), card-heart, card-zoom, card-icon-circle, card-cart.
- Heading colour confirmed (79:1593): Josefin Sans 700 42, **#1A0B5B**, centred. Same style for every section heading.
- Slider indicator (79:1592): 4 pills, h 4, radius 10: active 24 wide #FB2E86, others 16 wide #FEBAD7, 6–7px gap, centred ≈ 53px below the cards.

## 5. Latest Products — heading 79:1595, tabs 79:1619, 6 cards (102:12420 normal, 102:12540 hover, …)
- Tabs: Lato 400 18, active #FB2E86 with 1px underline (#FB2E86, tab-underline.svg) 91 wide, others #151875. Gaps ≈ 58/60px. Order: New Arrival, Best Seller, Featured, Special Offer.
- Card 370 × 314 (3 per row, ≈27 / 37px gaps, rows 120px apart incl. text): image box 370 × 277 bg #F7F7F7 (hover: white), image ≈ 223 × 229 at (73, 33).
- Text row under image (y≈293): name Josefin Sans 400 16 #151875 left; price Josefin Sans 400 14 #151875; old price Josefin Sans 400 12 #FB2448 line-through, right. Thin underline under the name (latest-line.svg; hover latest-line-hover.svg).
- Hover (102:12540): "Sale" badge top-left (sale-badge.svg 85 × 57 + text "Sale" Josefin Sans 600 14 #EEEFFB, rotated −18°); left icon column: cart in circle (30) at y 146, heart (17) at y 193, zoom (15) at y 224.
- Assets: latest-chair-1.png, latest-chair-hover.png, latest-line*.svg, sale-badge.svg, latest-heart.svg, latest-zoom.svg (+ card-icon-circle, card-cart from §4).

## 6. What Shopex Offer — heading 79:1596 + 4 cards (79:1154 …), icons group 146:3109
- Card 270 × 320, bg white, shadow 0 8 40 rgba(49,32,138,.05) (token "shadow"). ≈28px gaps.
- Title list titles (Josefin Sans 600 22) #151875, centred at y 148. Text Lato 700 16 / 25.6, rgba(26,11,91,.3), centred, width ≈216 at y 190.
- Icon 65 × 65 centred at top (y≈56). Icons: free-delivery, cashback, premium-quality, 24-hours-support. **Icon assets not read (Figma limit).**

## Not read yet (Figma Starter plan MCP limit reached)
7 Unique Features (79:516) · 8 Trending (108:3491, 102:12562) · 9 Discount Item (79:535, tabs 79:1606) · 10 Promo banners (76:538, 76:545 — sizes only from metadata: 420 × 270 cards, 29px gap, title 26px tall, link 19px) · 11 Top Categories (102:11742) · 12 Brands strip (146:3113: one 904 × 93 image) · 13 Newsletter (79:715: 1920 × 462 band, heading 574 wide, button 173 × 49) · 14 Latest Blog (102:12120: cards 370 × 493) · 15 Footer (79:1366: 1920 × 532) · service icons (146:3109).
Layout positions above come from get_metadata only; colours, fonts and assets for these still need get_design_context.
