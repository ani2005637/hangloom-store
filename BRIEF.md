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

## Sections & Catalogue (`src/data/products.ts`, single source of truth)
Four strictly isolated sections switched ONLY via the top section tabs (**`Men`** default, **`Women`**, **`Boys`**, **`Girls`**). Each section shows only its own products, types, and prev/next piece navigation. Every section has **exactly 12 distinct clothing types**:
- **Men (`XS`–`XXL`):** t-shirt, formal shirt, polo, hoodie, sweatshirt, track jacket, denim jacket, kurta, jeans, cargo pants, formal trousers, shorts.
- **Women (`XS`–`XXL`):** top, t-shirt, shirt, kurti, saree, dress, hoodie, denim jacket, jeans, palazzo pants, skirt, co-ord set.
- **Boys (`XS`–`XL` + Size guide in product view):** t-shirt, shirt, polo, hoodie, sweatshirt, jacket, kurta set, jeans, joggers, shorts, dungarees, night suit.
- **Girls (`XS`–`XL` + Size guide in product view):** top, t-shirt, frock, party dress, lehenga, kurti set, hoodie, jacket, jeans, leggings, skirt, night suit.

Sizes appear **only inside the product view**, below the product details. Boys and Girls include a **Size guide** link inside the product view showing chest, waist, and length in cm (marked as estimates). No age-based sizes anywhere.

Sections with zero photos yet show only a minimal **`Coming soon`** screen (title, `"Coming soon"`, and that section's 12 clothing types — no cross-section buttons).

Only the currently open section mounts its garment images (lazy per-section loading).
All prices and measurements are marked as placeholders.

## Drop-in photo pipeline (free)
- Progress across all 48 images is tracked in `IMAGE_PROGRESS.md`.
- Source photos live in `assets/photos/` (one garment on a hanger, no people, front view, plain contrasting background, no logos, text or cartoon characters).
- Run `node scripts/remove-bg.mjs` to strip backgrounds locally with `sharp` into transparent WebPs in `public/garments/` and regenerate `src/data/garmentCutouts.json`.
- `photoReady` is derived automatically from `src/data/garmentCutouts.json`: missing photos display as `"Photo coming soon"` hanging placeholder cards and **cannot** be added to the bag.

## Screens
1. **Rail (home).** Brushed metal rail, larger slightly overlapping photorealistic cutout garments on hangers over a soft grey studio backdrop. Shows about **6 pieces at a time**; drag, swipe, click side arrows, or click any of the 12 type buttons to slide smoothly. Hover turns pieces up to `±25°`, parts neighbours, swings hanger with damped spring and soft cloth sway.
2. **Piece view.** Same canvas, no reload: selected piece moves left of center and enlarges while others fade out. Swinging paper hang tag attached at shoulder, size buttons (below product details; Boys/Girls include Size guide in cm), Add to bag (requires size; disabled when `"Photo coming soon"`; flies cutout in a curved 700 ms arc to Bag, bounces Bag button, updates count, turns lime & reads `"In the bag"`, opens bag drawer — respects reduced motion), prev/next arrows strictly inside the current section, Back to rail.
3. **Bag drawer.** Persisted across page refresh, shows **section and size** on every item, quantity controls, remove, INR subtotal, free-shipping progress bar (`₹4,999`).

## Free only
Use only free tools, assets and services. No paid APIs, credits or subscriptions.
No brand names or logos anywhere. Respect `prefers-reduced-motion`.
