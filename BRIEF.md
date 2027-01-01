# Build brief: interactive 3D clothing store

## Goal
An original streetwear store combining two references in `refs/`:
- **A (rail):** clothes hanging on a rail that swing and open into a product view.
- **B (studio):** a floating garment over fit tools and a lookbook.

Match their interaction quality and layout logic. Use original copy, product names, and
imagery; never copy the reference brands (OVERT, KOVA). No brand or company name or
logo anywhere. Currency: INR, configured in `src/lib/config.ts`.

## Stack
Versions are pinned in `package.json`; do not add libraries without asking.
Next.js (App Router) + TypeScript, Tailwind v4, three + React Three Fiber + drei,
postprocessing (light use), GSAP (scene timelines), Motion (UI), Zustand (bag, selection).
Approved free package for Part 4: `@mediapipe/tasks-vision@0.10.35`.

## Layout (Rail-only — updated)
- Full-screen `100dvh` 3D hanging rail experience. No product grid or filter bar below the rail; shoppers browse and select exclusively from the top rail (and search bar).
- **Wishlist**, **Try on** (Men & Women only), **Sale / old price**, **Colour swatches**, **Size advisor**, and **Add to bag** live inside the **product view (`PiecePanel`)**.
- Top nav keeps: `Shop`, `New Arrivals`, `Sale`, Search, Language (`EN` / `हिं`), Theme toggle (dark default / light), Wishlist drawer, Bag drawer.
- Four strictly isolated sections switched ONLY via the top section tabs (**`Men`** default, **`Women`**, **`Boys`**, **`Girls`**). Each section shows only its own 12 clothing types and prev/next navigation.

## Sections & Catalogue (`src/data/products.ts`, single source of truth)
- **Men (`XS`–`XXL`):** t-shirt, formal shirt, polo, hoodie, sweatshirt, track jacket, denim jacket, kurta, jeans, cargo pants, formal trousers, shorts.
- **Women (`XS`–`XXL`):** top, t-shirt, shirt, kurti, saree, dress, hoodie, denim jacket, jeans, palazzo pants, skirt, co-ord set.
- **Boys (`XS`–`XL` + Size guide & youth advisor):** t-shirt, shirt, polo, hoodie, sweatshirt, jacket, kurta set, jeans, joggers, shorts, dungarees, night suit.
- **Girls (`XS`–`XL` + Size guide & youth advisor):** top, t-shirt, frock, party dress, lehenga, kurti set, hoodie, jacket, jeans, leggings, skirt, night suit.

No age-based sizes anywhere. Missing photos show `"Photo coming soon"` cards and cannot be added to bag.

## Photo & Local Colour Preview Pipeline
- Pending product images tracked in `IMAGE_PROGRESS.md` (generating one at a time is approved; stop gracefully on rate limits and report remaining count + reset time).
- Source photos live in `assets/photos/`. Background removal runs locally via `node scripts/remove-bg.mjs` (`sharp`) into `public/garments/`.
- **Local colour previews (`node scripts/generate-color-variants.mjs`):** For plain solid-colour garments only (never printed, striped, tie-dye, bordered, or washed denim), creates 3–4 colour preview WebPs locally using `sharp` luminance-preserving tinting that preserves natural folds and fabric texture while keeping the hanger and hook untouched. Stored in `public/garments/variants/` with manifest `src/data/colorVariants.json`, clearly labelled **`"Colour preview"`** in the UI.
- Clicking a round swatch in the product view swaps the 3D garment photo immediately and saves that exact colour into the bag.

## Progress Plan
- **PART 1 (done, refined to rail-only):** Dark theme default with light toggle, near-black bg, charcoal cards, orange accent, soft purple rail glow, full nav, wishlist, Hindi/English toggle, Sale/New metadata moved into product view.
- **PART 2 (done):** Small price tag clipped on every hanger, mobile `360px` single-hero edge peek with swipe, arrows, and orange pagination dots.
- **PART 3 (building now) — Size advisor:**
  - Tabs: `"Find my size"` and `"Size chart"`.
  - Men & Women: height/weight sliders (`cm`/`ft`, `kg`/`lb`) with live estimate, body shape (bust/chest, stomach, hips), fit preference (close, as designed, relaxed). Result: size in a ring with estimated fit match %, short reasons, fit bars (chest, waist, hips, length), slider to compare sizes, `"Add to bag"`. Shows `"Your size: M, check again"` on the product. Labelled as an estimate.
  - Boys & Girls: height and age only, no weight or body-shape questions, answers are **never saved**.
- **PART 4 — Try-on (Men and Women only):** Mannequin side panel + camera/uploaded photo via `@mediapipe/tasks-vision@0.10.35`. Local browser processing only, permission on click, stop camera on close. Labelled `"Preview, not exact fit"`.
- **PART 5 — Product page details:** Quantity selector, Save button, delivery estimate (placeholder), COD note (confirm with owner), materials/care, details/returns, WhatsApp link (confirm number with owner).
- **PART 6 — Reviews (demo, local only):** `"No reviews yet"` + form including `"Does it run big / tight in the chest / which size did you get?"`. Saved in browser only, labelled demo, stars only for real reviews.

## Free only
Use only free tools, assets and services. No paid APIs, credits or subscriptions.
No brand names or logos anywhere. Respect `prefers-reduced-motion`.
