# Hekto — E‑commerce Home Page APIs

API specification derived from the Figma design **"Project — Ecom (An Ecommerce UI Kit)"**, Home Page frame (`node-id 87:622`).

This document lists **every section of the home page**, how many APIs each needs, and the full **request + response structure** for each endpoint.

---

## Conventions

- **Base URL:** `https://api.hekto.com/api/v1`
- **Format:** JSON (`Content-Type: application/json`)
- **Auth:** Public endpoints need no token. Cart/wishlist/account endpoints send `Authorization: Bearer <token>`.
- **Standard success envelope:**

```json
{
  "success": true,
  "message": "OK",
  "data": { }
}
```

- **Standard error envelope:**

```json
{
  "success": false,
  "message": "Resource not found",
  "errorCode": "NOT_FOUND",
  "data": null
}
```

- **Pagination (list endpoints):**

```json
"meta": {
  "page": 1,
  "limit": 8,
  "total": 42,
  "totalPages": 6
}
```

- **Images:** All image URLs below use public dummy placeholder hosts (`picsum.photos`, `placehold.co`). Swap these for your CDN/S3 URLs in production. These are **not** open-source assets — safe to use as throwaway placeholders.

---

## Section → API map (summary)

| # | Home page section | Figma node | APIs | Endpoint(s) |
|---|-------------------|-----------|------|-------------|
| 1 | Top announcement bar | `79:1232` | 1 | `GET /config/announcement-bar` |
| 2 | Navigation bar + search + cart badge | `79:1399` | 3 | `GET /navigation/menu`, `GET /search/suggestions`, `GET /cart/summary` |
| 3 | Hero / promotional slider | `64:676` | 1 | `GET /home/hero-banners` |
| 4 | Featured Products | `77:522…` | 1 | `GET /products/featured` |
| 5 | Latest Products (tabbed) | `102:12540…` | 1 | `GET /products/latest` |
| 6 | What Shopex Offer (services) | `79:1154…` | 1 | `GET /home/services` |
| 7 | Unique Features (promo) | `79:516` | 1 | `GET /home/unique-features` |
| 8 | Trending Products (+ side offers/list) | `108:3491…` | 1 | `GET /products/trending` |
| 9 | Discount Item (tabbed) | `79:535` | 1 | `GET /home/discount-item` |
| 10 | Promo offer banners (2 cards) | `76:538`, `76:545` | 1 | `GET /home/promo-banners` |
| 11 | Top Categories | `102:11742…` | 1 | `GET /categories/top` |
| 12 | Brand / partner logos strip | `146:3113` | 1 | `GET /home/brands` |
| 13 | Newsletter subscribe | `79:715` | 1 | `POST /newsletter/subscribe` |
| 14 | Latest Blog | `102:12120…` | 1 | `GET /blog/latest` |
| 15 | Footer | `79:1366` | 1 | `GET /config/footer` |
| — | (Optional) single aggregate home feed | whole page | 1 | `GET /home` |

**Total: ~17 endpoints** (16 section endpoints + 1 optional aggregate).

> Tip: For the fastest first paint you can call the single **`GET /home`** aggregate (§16) once, and keep the per‑section endpoints for lazy loading, tab switching, and pagination.

---

## 1. Top Announcement Bar  `79:1232`

Thin top strip: contact email/phone, language & currency selector, login/register links, social icons.

### `GET /config/announcement-bar`

**Request:** no params.

**Response:**

```json
{
  "success": true,
  "data": {
    "contact": {
      "email": "mhhasanul@gmail.com",
      "phone": "(12345)67890"
    },
    "languages": [
      { "code": "en", "label": "English", "default": true },
      { "code": "bn", "label": "Bangla", "default": false }
    ],
    "currencies": [
      { "code": "USD", "symbol": "$", "default": true },
      { "code": "INR", "symbol": "₹", "default": false }
    ],
    "links": [
      { "label": "Login", "url": "/login" },
      { "label": "Register", "url": "/register" }
    ],
    "social": [
      { "platform": "facebook", "url": "https://facebook.com/hekto" },
      { "platform": "instagram", "url": "https://instagram.com/hekto" },
      { "platform": "twitter", "url": "https://twitter.com/hekto" }
    ]
  }
}
```

---

## 2. Navigation Bar  `79:1399`

Logo (**Hekto**), menu (Home, Pages, Products, Blog, Shop, Contact), search box, wishlist + cart icons with badge counts.

This section uses **3 APIs**.

### 2a. `GET /navigation/menu`

**Request:** no params.

**Response:**

```json
{
  "success": true,
  "data": {
    "logo": {
      "text": "Hekto",
      "imageUrl": "https://placehold.co/100x40/png?text=Hekto"
    },
    "menu": [
      { "label": "Home", "url": "/", "children": [
        { "label": "Home v1", "url": "/" },
        { "label": "Home v2", "url": "/home-2" }
      ]},
      { "label": "Pages", "url": "/pages", "children": [] },
      { "label": "Products", "url": "/products", "children": [] },
      { "label": "Blog", "url": "/blog", "children": [] },
      { "label": "Shop", "url": "/shop", "children": [] },
      { "label": "Contact", "url": "/contact", "children": [] }
    ]
  }
}
```

### 2b. `GET /search/suggestions`

Live search typeahead in the nav search box.

**Query params:** `q` (string, required), `limit` (int, default 6)

`GET /search/suggestions?q=chair&limit=6`

**Response:**

```json
{
  "success": true,
  "data": {
    "query": "chair",
    "suggestions": [
      { "id": "p_101", "name": "Comfort Handy Craft", "type": "product", "thumbnail": "https://picsum.photos/seed/p101/60/60", "price": 42.0 },
      { "id": "c_12", "name": "Wing Chair", "type": "category", "url": "/category/wing-chair" }
    ]
  }
}
```

### 2c. `GET /cart/summary`

Cart + wishlist badge counts. Requires auth (or guest cart id).

**Headers:** `Authorization: Bearer <token>` *(optional for guests — pass `X-Cart-Id`)*

**Response:**

```json
{
  "success": true,
  "data": {
    "cart": { "itemCount": 3, "subtotal": 164.0, "currency": "USD" },
    "wishlist": { "itemCount": 2 }
  }
}
```

---

## 3. Hero / Promotional Slider  `64:676`

Full‑width hero carousel. Each slide: small eyebrow text, big heading, description, "Shop Now" CTA, product image, discount badge, pagination dots.

### `GET /home/hero-banners`

**Request:** no params.

**Response:**

```json
{
  "success": true,
  "data": {
    "slides": [
      {
        "id": "hero_1",
        "eyebrow": "Best Furniture For Your Castle....",
        "title": "New Furniture Collection Trends in 2020",
        "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Magna in est adipiscing in phasellus non in justo.",
        "badge": { "text": "50% off", "visible": true },
        "cta": { "label": "Shop Now", "url": "/products?collection=new" },
        "image": "https://picsum.photos/seed/hero1/700/700",
        "backgroundColor": "#FFF6FB",
        "order": 1
      },
      {
        "id": "hero_2",
        "eyebrow": "Best Furniture For Your Castle....",
        "title": "Big Sale On All Products",
        "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
        "badge": { "text": "30% off", "visible": true },
        "cta": { "label": "Shop Now", "url": "/products?sale=true" },
        "image": "https://picsum.photos/seed/hero2/700/700",
        "backgroundColor": "#F2F0FF",
        "order": 2
      }
    ]
  }
}
```

---

## 4. Featured Products  `77:522 / 77:548 / 77:584 / 77:620`

Row of 4 product cards. Hovered/active card shows "View Details" + action icons (cart, wishlist, compare).

### `GET /products/featured`

**Query params:** `limit` (int, default 4)

**Response:**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "p_201",
        "name": "Cantilever Chair",
        "code": "Y523201",
        "image": "https://picsum.photos/seed/feat201/270/250",
        "price": 42.0,
        "originalPrice": 65.0,
        "currency": "USD",
        "rating": 4.5,
        "reviewCount": 24,
        "colors": ["#DE9034", "#2D8EFF", "#2BD97C"],
        "badge": "SALE",
        "inStock": true,
        "url": "/product/cantilever-chair"
      },
      {
        "id": "p_202",
        "name": "Cantilever Chair",
        "code": "Y523202",
        "image": "https://picsum.photos/seed/feat202/270/250",
        "price": 42.0,
        "originalPrice": null,
        "currency": "USD",
        "rating": 4.0,
        "reviewCount": 11,
        "colors": ["#2D8EFF", "#EB5757"],
        "badge": null,
        "inStock": true,
        "url": "/product/cantilever-chair-2"
      }
    ],
    "meta": { "page": 1, "limit": 4, "total": 4, "totalPages": 1 }
  }
}
```

---

## 5. Latest Products  (tabbed)  `102:12540 …`

Heading "Latest Products" with tabs: **New Arrival · Best Seller · Featured · Special Offer** (`79:1619`). Grid of 6 product cards with old/new price.

### `GET /products/latest`

**Query params:**
- `tab` — one of `new-arrival` (default) \| `best-seller` \| `featured` \| `special-offer`
- `limit` (int, default 6), `page` (int, default 1)

`GET /products/latest?tab=new-arrival&limit=6`

**Response:**

```json
{
  "success": true,
  "data": {
    "activeTab": "new-arrival",
    "tabs": [
      { "key": "new-arrival", "label": "New Arrival" },
      { "key": "best-seller", "label": "Best Seller" },
      { "key": "featured", "label": "Featured" },
      { "key": "special-offer", "label": "Special Offer" }
    ],
    "items": [
      {
        "id": "p_301",
        "name": "Comfort Handy Craft",
        "image": "https://picsum.photos/seed/lat301/300/250",
        "price": 42.0,
        "originalPrice": 65.0,
        "currency": "USD",
        "rating": 4.0,
        "badge": "SALE",
        "inStock": true,
        "url": "/product/comfort-handy-craft"
      }
    ],
    "meta": { "page": 1, "limit": 6, "total": 24, "totalPages": 4 }
  }
}
```

---

## 6. What Shopex Offer!  (services)  `79:1154 …`

4 static value‑proposition cards (icon + title + text): **Free Delivery · Cashback · Premium Quality · 24/7 Support** (icons `146:3109`).

### `GET /home/services`

**Response:**

```json
{
  "success": true,
  "data": {
    "heading": "What Shopex Offer!",
    "services": [
      {
        "id": "svc_1",
        "icon": "https://placehold.co/65x65/png?text=Truck",
        "title": "24/7 Support",
        "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit."
      },
      {
        "id": "svc_2",
        "icon": "https://placehold.co/65x65/png?text=Cash",
        "title": "Cashback",
        "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit."
      },
      {
        "id": "svc_3",
        "icon": "https://placehold.co/65x65/png?text=Quality",
        "title": "Premium Quality",
        "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit."
      },
      {
        "id": "svc_4",
        "icon": "https://placehold.co/65x65/png?text=Delivery",
        "title": "Free Delivery",
        "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit."
      }
    ]
  }
}
```

---

## 7. Unique Features of Latest & Trending Products  `79:516`

Promo band: product image + heading + bullet list + "Add to Cart" CTA.

### `GET /home/unique-features`

**Response:**

```json
{
  "success": true,
  "data": {
    "title": "Unique Features Of Latest & Trending Products",
    "image": "https://picsum.photos/seed/unique/500/550",
    "bullets": [
      { "color": "#A435FF", "text": "All frames constructed with hardwood solids and laminates" },
      { "color": "#FF4858", "text": "Reinforced with double wood dowels, glue, screw - nails corner blocks and machine nails" },
      { "color": "#00D4FF", "text": "Arms, backs and seats are structurally reinforced" }
    ],
    "cta": { "label": "Add To Cart", "url": "/product/unique-sofa" },
    "productName": "Mini LCD Sofa",
    "price": 32.0,
    "code": "HJ1992"
  }
}
```

---

## 8. Trending Products  `108:3491 …`

Heading "Trending Products" + 4 product cards, plus two side promo tiles ("23% off in all products", "Save 23% off") and a small "trending list" of 3 mini products with price (`102:12562 …`).

### `GET /products/trending`

**Query params:** `limit` (int, default 4)

**Response:**

```json
{
  "success": true,
  "data": {
    "heading": "Trending Products",
    "items": [
      {
        "id": "p_401",
        "name": "Cantilever Chair",
        "image": "https://picsum.photos/seed/trend401/270/220",
        "price": 26.0,
        "originalPrice": 42.0,
        "currency": "USD",
        "rating": 4.5,
        "url": "/product/cantilever-chair"
      }
    ],
    "sidePromos": [
      {
        "id": "promo_a",
        "title": "23% off in all products",
        "cta": { "label": "Shop Now", "url": "/products?discount=23" },
        "image": "https://picsum.photos/seed/promoA/213/207",
        "backgroundColor": "#FFF6FB"
      },
      {
        "id": "promo_b",
        "title": "23% off in all products",
        "cta": { "label": "View Collection", "url": "/collections/featured" },
        "image": "https://picsum.photos/seed/promoB/312/173",
        "backgroundColor": "#EEEFFB"
      }
    ],
    "trendingList": [
      { "id": "p_410", "name": "Executive Seat chair", "image": "https://picsum.photos/seed/tl410/60/60", "price": 32.0 },
      { "id": "p_411", "name": "Executive Seat chair", "image": "https://picsum.photos/seed/tl411/60/60", "price": 32.0 },
      { "id": "p_412", "name": "Executive Seat chair", "image": "https://picsum.photos/seed/tl412/60/60", "price": 32.0 }
    ]
  }
}
```

---

## 9. Discount Item  (tabbed)  `79:535`

Heading "Discount Item" with tabs **Wood Chair · Plastic Chair · Sofa Collection** (`79:1606`). Shows one featured discounted product: image, title, description, checklist of features, "Shop Now" CTA.

### `GET /home/discount-item`

**Query params:** `category` — `wood-chair` (default) \| `plastic-chair` \| `sofa-collection`

`GET /home/discount-item?category=wood-chair`

**Response:**

```json
{
  "success": true,
  "data": {
    "heading": "Discount Item",
    "activeCategory": "wood-chair",
    "categories": [
      { "key": "wood-chair", "label": "Wood Chair" },
      { "key": "plastic-chair", "label": "Plastic Chair" },
      { "key": "sofa-collection", "label": "Sofa Collection" }
    ],
    "item": {
      "id": "p_501",
      "title": "20% Discount Of All Products",
      "name": "Eams Sofa Compact",
      "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec vitae lorem.",
      "features": [
        "Material expose like metals",
        "Clear & smooth Features",
        "Classic design",
        "Metal expose like metals"
      ],
      "image": "https://picsum.photos/seed/discount501/400/400",
      "price": 26.0,
      "originalPrice": 42.0,
      "cta": { "label": "Shop Now", "url": "/product/eams-sofa-compact" }
    }
  }
}
```

---

## 10. Promo Offer Banners  `76:538 / 76:545`

Two wide offer tiles ("23% off in all products" → Shop Now / View Collection) with product images. (If you prefer, these can be merged into §8's `sidePromos`; kept separate here as a dedicated endpoint.)

### `GET /home/promo-banners`

**Query params:** `placement` (string, default `home-mid`)

**Response:**

```json
{
  "success": true,
  "data": {
    "banners": [
      {
        "id": "banner_1",
        "title": "23% off in all products",
        "cta": { "label": "Shop Now", "url": "/products?discount=23" },
        "image": "https://picsum.photos/seed/banner1/213/207",
        "backgroundColor": "#FFF6FB",
        "order": 1
      },
      {
        "id": "banner_2",
        "title": "23% off in all products",
        "cta": { "label": "View Collection", "url": "/collections" },
        "image": "https://picsum.photos/seed/banner2/312/173",
        "backgroundColor": "#EEEFFB",
        "order": 2
      }
    ]
  }
}
```

---

## 11. Top Categories  `102:11742 …`

Heading "Top Categories" + 4 round category cards (image, title, price-from, add-to-cart hover) with pagination dots.

### `GET /categories/top`

**Query params:** `limit` (int, default 4)

**Response:**

```json
{
  "success": true,
  "data": {
    "heading": "Top Categories",
    "items": [
      {
        "id": "cat_1",
        "name": "Mini LCD Sofa",
        "image": "https://picsum.photos/seed/cat1/270/270",
        "priceFrom": 139.0,
        "currency": "USD",
        "productCount": 32,
        "url": "/category/sofa"
      },
      {
        "id": "cat_2",
        "name": "Mini LCD Chair",
        "image": "https://picsum.photos/seed/cat2/270/270",
        "priceFrom": 99.0,
        "currency": "USD",
        "productCount": 54,
        "url": "/category/chair"
      }
    ],
    "meta": { "page": 1, "limit": 4, "total": 12, "totalPages": 3 }
  }
}
```

---

## 12. Brand / Partner Logos Strip  `146:3113`

Grey strip of partner brand logos (image `1174`).

### `GET /home/brands`

**Response:**

```json
{
  "success": true,
  "data": {
    "brands": [
      { "id": "br_1", "name": "Brand One", "logo": "https://placehold.co/120x40/png?text=Brand+1", "url": "https://brand1.com" },
      { "id": "br_2", "name": "Brand Two", "logo": "https://placehold.co/120x40/png?text=Brand+2", "url": "https://brand2.com" },
      { "id": "br_3", "name": "Brand Three", "logo": "https://placehold.co/120x40/png?text=Brand+3", "url": "https://brand3.com" },
      { "id": "br_4", "name": "Brand Four", "logo": "https://placehold.co/120x40/png?text=Brand+4", "url": "https://brand4.com" },
      { "id": "br_5", "name": "Brand Five", "logo": "https://placehold.co/120x40/png?text=Brand+5", "url": "https://brand5.com" }
    ]
  }
}
```

---

## 13. Newsletter Subscribe  `79:715`

Band: "Get Latest Update By Subscribe Our Newsletter" + email input + "Shop Now"/Sign Up button.

### `POST /newsletter/subscribe`

**Request body:**

```json
{
  "email": "user@example.com",
  "source": "home-newsletter"
}
```

**Validation:** `email` required, valid email format.

**Response (201):**

```json
{
  "success": true,
  "message": "Subscribed successfully",
  "data": {
    "id": "sub_9001",
    "email": "user@example.com",
    "subscribedAt": "2026-12-03T10:15:00Z"
  }
}
```

**Error (409 — already subscribed):**

```json
{
  "success": false,
  "message": "This email is already subscribed",
  "errorCode": "ALREADY_SUBSCRIBED",
  "data": null
}
```

---

## 14. Latest Blog  `102:12120 …`

Heading "Latest Blog" + 3 blog cards (image, author, date, title, excerpt, "Read More").

### `GET /blog/latest`

**Query params:** `limit` (int, default 3)

**Response:**

```json
{
  "success": true,
  "data": {
    "heading": "Latest Blog",
    "posts": [
      {
        "id": "blog_1",
        "title": "Top essential Trends in 2021",
        "excerpt": "More off this less hello samlande lied much over tightly circa horse taped.",
        "image": "https://picsum.photos/seed/blog1/370/250",
        "author": "SaberAli",
        "publishedAt": "2026-11-21T00:00:00Z",
        "readTime": "4 min",
        "url": "/blog/top-essential-trends-2021"
      },
      {
        "id": "blog_2",
        "title": "Top essential Trends in 2021",
        "excerpt": "More off this less hello samlande lied much over tightly circa horse taped.",
        "image": "https://picsum.photos/seed/blog2/370/250",
        "author": "Surfiya Zakir",
        "publishedAt": "2026-11-21T00:00:00Z",
        "readTime": "3 min",
        "url": "/blog/top-essential-trends-2021-2"
      },
      {
        "id": "blog_3",
        "title": "Top essential Trends in 2021",
        "excerpt": "More off this less hello samlande lied much over tightly circa horse taped.",
        "image": "https://picsum.photos/seed/blog3/370/250",
        "author": "Saber Ali",
        "publishedAt": "2026-11-21T00:00:00Z",
        "readTime": "5 min",
        "url": "/blog/top-essential-trends-2021-3"
      }
    ],
    "meta": { "page": 1, "limit": 3, "total": 9, "totalPages": 3 }
  }
}
```

---

## 15. Footer  `79:1366`

Logo + newsletter input, link columns (Categories, Customer Care, Pages), contact address, social icons, app badges, copyright.

### `GET /config/footer`

**Response:**

```json
{
  "success": true,
  "data": {
    "logo": { "text": "Hekto", "imageUrl": "https://placehold.co/100x40/png?text=Hekto" },
    "newsletterPlaceholder": "Enter Email Address",
    "columns": [
      {
        "title": "Categories",
        "links": [
          { "label": "Laptops & Computers", "url": "/category/laptops" },
          { "label": "Cameras & Photography", "url": "/category/cameras" },
          { "label": "Smart Phones & Tablets", "url": "/category/phones" },
          { "label": "Video Games & Consoles", "url": "/category/games" }
        ]
      },
      {
        "title": "Customer Care",
        "links": [
          { "label": "My Account", "url": "/account" },
          { "label": "Discount", "url": "/discount" },
          { "label": "Returns", "url": "/returns" },
          { "label": "Orders History", "url": "/orders" },
          { "label": "Order Tracking", "url": "/tracking" }
        ]
      },
      {
        "title": "Pages",
        "links": [
          { "label": "Blog", "url": "/blog" },
          { "label": "Browse the Shop", "url": "/shop" },
          { "label": "Category", "url": "/categories" },
          { "label": "Pre-Built Pages", "url": "/pages" },
          { "label": "Visual Composer", "url": "/composer" }
        ]
      }
    ],
    "contact": {
      "address": "17 Princess Road, London, Greater London NW1 8JR, UK",
      "email": "support@hekto.com",
      "phone": "+1 (12345) 67890"
    },
    "social": [
      { "platform": "facebook", "url": "https://facebook.com/hekto" },
      { "platform": "instagram", "url": "https://instagram.com/hekto" },
      { "platform": "twitter", "url": "https://twitter.com/hekto" }
    ],
    "copyright": "©Webecy - All Rights Reserved"
  }
}
```

---

## 16. (Optional) Aggregate Home Feed

One call that returns everything above, to render the home page in a single round‑trip.

### `GET /home`

**Query params:** `currency` (default `USD`), `lang` (default `en`)

**Response (shape):**

```json
{
  "success": true,
  "data": {
    "announcementBar": { "...": "see §1" },
    "navigation": { "...": "see §2a" },
    "heroBanners": { "...": "see §3" },
    "featuredProducts": { "...": "see §4" },
    "latestProducts": { "...": "see §5 (default tab)" },
    "services": { "...": "see §6" },
    "uniqueFeatures": { "...": "see §7" },
    "trendingProducts": { "...": "see §8" },
    "discountItem": { "...": "see §9 (default category)" },
    "promoBanners": { "...": "see §10" },
    "topCategories": { "...": "see §11" },
    "brands": { "...": "see §12" },
    "latestBlog": { "...": "see §14" },
    "footer": { "...": "see §15" }
  }
}
```

> The tabbed sections (Latest Products §5, Discount Item §9) return their **default** tab in the aggregate; switching tabs client‑side calls the dedicated endpoint.

---

## Shared object schemas

### Product

| Field | Type | Notes |
|-------|------|-------|
| `id` | string | Unique id |
| `name` | string | Product title |
| `code` | string | SKU / product code |
| `image` | string (URL) | Primary image |
| `price` | number | Current price |
| `originalPrice` | number \| null | Strike‑through price when on sale |
| `currency` | string | ISO code, e.g. `USD` |
| `rating` | number | 0–5 |
| `reviewCount` | int | Number of reviews |
| `colors` | string[] | Hex swatches |
| `badge` | string \| null | `SALE` / `NEW` / `HOT` / null |
| `inStock` | boolean | Availability |
| `url` | string | PDP slug/path |

### Category

| Field | Type |
|-------|------|
| `id` | string |
| `name` | string |
| `image` | string (URL) |
| `priceFrom` | number |
| `productCount` | int |
| `url` | string |

### Blog Post

| Field | Type |
|-------|------|
| `id` | string |
| `title` | string |
| `excerpt` | string |
| `image` | string (URL) |
| `author` | string |
| `publishedAt` | string (ISO 8601) |
| `readTime` | string |
| `url` | string |

---

## Notes for implementation

- Sections **6 (Services)**, **7 (Unique Features)**, **12 (Brands)**, **15 (Footer)**, and **1 (Announcement bar)** are essentially CMS/config content — serve them from a config/CMS table, cache aggressively.
- Sections **4, 5, 8, 9, 11, 14** are catalog/content driven — paginate and cache per tab/category.
- Replace all `picsum.photos` / `placehold.co` URLs with real CDN URLs; the schema fields stay identical.
