# AI Model Image & Video Progress Tracker (Men & Women — 24 items)

Rules:
- **Men and Women only.** Boys and Girls keep product photos only (never generate model photos for Boys or Girls).
- Invented adult model wearing each garment, using the **existing garment photo in `assets/photos/` as the exact reference image**.
- Same colour, pattern, and cut as the real garment photo.
- Full body, front view, natural pose, dark studio background, **no logos, no text**.
- `3:4` portrait ratio. Save images to `public/models-worn/<cutoutKey>.jpg` (or `.webp`).
- Label in product view: **"AI model image"**.
- Video: 6-second silent MP4 generated locally with `ffmpeg-static@5.2.0` (`scripts/make-model-video.mjs`), slow smooth zoom & pan, under 2 MB, saved to `public/models-worn/<cutoutKey>.mp4`. Lazy-loaded **only when Play is clicked**.
- Check `public/models-worn/` first and never remake an existing image or video.
- If the image quota is reached, stop cleanly and report the exact reset time.

## Summary
- **Batch 1 (first 3 requested):** `men-polo`, `men-formal-shirt`, `women-dress`
- **Images Done:** 3 / 24
- **Videos Done:** 3 / 24
- **Pending:** 21 / 24

---

## Batch 1 — First 3 items
| # | Section | Product ID | Garment Key | Reference Photo | Model Image (`public/models-worn/`) | Video (`.mp4`) | Status |
|---|---|---|---|---|---|---|---|
| 1 | Men | `men-polo` | `men-polo` | `assets/photos/men-polo.jpg` | `men-polo.jpg` | `men-polo.mp4` | **done** (190.7 KB) |
| 2 | Men | `men-formal-shirt` | `white-button-shirt` | `assets/photos/white-button-shirt.jpg` | `white-button-shirt.jpg` | `white-button-shirt.mp4` | **done** (202.0 KB) |
| 3 | Women | `women-dress` | `women-dress` | `assets/photos/women-dress.jpg` | `women-dress.jpg` | `women-dress.mp4` | **done** (211.5 KB) |

## Remaining Men (9 pending)
| # | Product ID | Garment Key | Reference Photo | Model Image | Video | Status |
|---|---|---|---|---|---|---|
| 4 | `men-t-shirt` | `black-graphic-tee` | `assets/photos/black-graphic-tee.jpg` | `black-graphic-tee.jpg` | `black-graphic-tee.mp4` | **pending** |
| 5 | `men-hoodie` | `hoodie` | `assets/photos/hoodie.jpg` | `hoodie.jpg` | `hoodie.mp4` | **pending** |
| 6 | `men-sweatshirt` | `cream-sweatshirt` | `assets/photos/cream-sweatshirt.jpg` | `cream-sweatshirt.jpg` | `cream-sweatshirt.mp4` | **pending** |
| 7 | `men-track-jacket` | `track-jacket` | `assets/photos/track-jacket.jpg` | `track-jacket.jpg` | `track-jacket.mp4` | **pending** |
| 8 | `men-denim-jacket` | `denim-jacket` | `assets/photos/denim-jacket.jpg` | `denim-jacket.jpg` | `denim-jacket.mp4` | **pending** |
| 9 | `men-kurta` | `men-kurta` | `assets/photos/men-kurta.jpg` | `men-kurta.jpg` | `men-kurta.mp4` | **pending** |
| 10 | `men-jeans` | `men-jeans` | `assets/photos/men-jeans.jpg` | `men-jeans.jpg` | `men-jeans.mp4` | **pending** |
| 11 | `men-cargo-pants` | `olive-cargo-pants` | `assets/photos/olive-cargo-pants.jpg` | `olive-cargo-pants.jpg` | `olive-cargo-pants.mp4` | **pending** |
| 12 | `men-formal-trousers` | `wide-leg-trousers` | `assets/photos/wide-leg-trousers.jpg` | `wide-leg-trousers.jpg` | `wide-leg-trousers.mp4` | **pending** |
| 13 | `men-shorts` | `beige-shorts` | `assets/photos/beige-shorts.jpg` | `beige-shorts.jpg` | `beige-shorts.mp4` | **pending** |

## Remaining Women (11 pending)
| # | Product ID | Garment Key | Reference Photo | Model Image | Video | Status |
|---|---|---|---|---|---|---|
| 14 | `women-top` | `tank` | `assets/photos/tank.jpg` | `tank.jpg` | `tank.mp4` | **pending** |
| 15 | `women-t-shirt` | `graphic-tee` | `assets/photos/graphic-tee.jpg` | `graphic-tee.jpg` | `graphic-tee.mp4` | **pending** |
| 16 | `women-shirt` | `women-shirt` | `assets/photos/women-shirt.jpg` | `women-shirt.jpg` | `women-shirt.mp4` | **pending** |
| 17 | `women-kurti` | `women-kurti` | `assets/photos/women-kurti.jpg` | `women-kurti.jpg` | `women-kurti.mp4` | **pending** |
| 18 | `women-saree` | `women-saree` | `assets/photos/women-saree.jpg` | `women-saree.jpg` | `women-saree.mp4` | **pending** |
| 19 | `women-hoodie` | `women-hoodie` | `assets/photos/women-hoodie.jpg` | `women-hoodie.jpg` | `women-hoodie.mp4` | **pending** |
| 20 | `women-denim-jacket` | `women-denim-jacket` | `assets/photos/women-denim-jacket.jpg` | `women-denim-jacket.jpg` | `women-denim-jacket.mp4` | **pending** |
| 21 | `women-jeans` | `women-jeans` | `assets/photos/women-jeans.jpg` | `women-jeans.jpg` | `women-jeans.mp4` | **pending** |
| 22 | `women-palazzo` | `women-palazzo` | `assets/photos/women-palazzo.jpg` | `women-palazzo.jpg` | `women-palazzo.mp4` | **pending** |
| 23 | `women-skirt` | `women-skirt` | `assets/photos/women-skirt.jpg` | `women-skirt.jpg` | `women-skirt.mp4` | **pending** |
| 24 | `women-coord-set` | `women-coord-set` | `assets/photos/women-coord-set.jpg` | `women-coord-set.jpg` | `women-coord-set.mp4` | **pending** |

*(Total: 12 Men + 12 Women = 24 exact items. Boys and Girls keep product photos only.)*
