import sharp from "sharp";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const photosDir = path.join(root, "assets", "photos");
const outDir = path.join(root, "public", "garments");
const metaOutPath = path.join(root, "src", "data", "garmentCutouts.json");

mkdirSync(outDir, { recursive: true });

// Per-garment cutout tuning (bg tolerance in weighted RGB distance)
// holeMaxYRatio limits enclosed pocket clearing to the hanger area (avoids punching out fabric stripes/highlights!)
const ITEMS = [
  { id: "hoodie", outerTol: 28, stepTol: 8, holeTol: 18, holeMaxYRatio: 0.26, softBand: 16, minHolePx: 30 },
  { id: "tank", outerTol: 22, stepTol: 6, holeTol: 16, holeMaxYRatio: 0.31, softBand: 12, minHolePx: 800, holeAvgRatio: 0.55 },
  { id: "track-jacket", outerTol: 18, stepTol: 4, holeTol: 12, holeMaxYRatio: 0.22, softBand: 10, minHolePx: 40 },
  { id: "wide-leg-trousers", outerTol: 36, stepTol: 10, holeTol: 20, holeMaxYRatio: 0.22, softBand: 14, minHolePx: 30 },
  { id: "jersey", outerTol: 26, stepTol: 8, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "graphic-tee", outerTol: 18, stepTol: 5, holeTol: 12, holeMaxYRatio: 0.22, softBand: 10, minHolePx: 40 },
  { id: "cream-sweatshirt", outerTol: 64, stepTol: 18, holeTol: 28, holeMaxYRatio: 0.26, softBand: 14, minHolePx: 30 },
  { id: "denim-jacket", outerTol: 26, stepTol: 8, holeTol: 16, holeMaxYRatio: 0.26, softBand: 14, minHolePx: 30 },
  { id: "olive-cargo-pants", outerTol: 30, stepTol: 9, holeTol: 18, holeMaxYRatio: 0.22, softBand: 14, minHolePx: 30 },
  { id: "black-graphic-tee", outerTol: 20, stepTol: 6, holeTol: 14, holeMaxYRatio: 0.24, softBand: 12, minHolePx: 30 },
  { id: "white-button-shirt", outerTol: 30, stepTol: 10, holeTol: 18, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "beige-shorts", outerTol: 32, stepTol: 10, holeTol: 18, holeMaxYRatio: 0.28, softBand: 14, minHolePx: 30 },
  // Men additional types
  { id: "men-polo", outerTol: 24, stepTol: 7, holeTol: 16, holeMaxYRatio: 0.24, softBand: 12, minHolePx: 30 },
  { id: "men-kurta", outerTol: 22, stepTol: 6, holeTol: 14, holeMaxYRatio: 0.16, softBand: 12, minHolePx: 30 },
  { id: "men-jeans", outerTol: 28, stepTol: 9, holeTol: 18, holeMaxYRatio: 0.22, softBand: 14, minHolePx: 30 },
  // Women additional types (auto-processed as soon as dropped into assets/photos/)
  { id: "women-shirt", outerTol: 18, stepTol: 5, holeTol: 12, holeMaxYRatio: 0.16, softBand: 10, minHolePx: 30 },
  { id: "women-kurti", outerTol: 52, stepTol: 18, holeTol: 28, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "women-saree", outerTol: 26, stepTol: 8, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "women-dress", outerTol: 26, stepTol: 8, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "women-hoodie", outerTol: 26, stepTol: 8, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "women-denim-jacket", outerTol: 26, stepTol: 8, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "women-jeans", outerTol: 28, stepTol: 9, holeTol: 18, holeMaxYRatio: 0.22, softBand: 14, minHolePx: 30 },
  { id: "women-palazzo", outerTol: 32, stepTol: 10, holeTol: 18, holeMaxYRatio: 0.24, softBand: 14, minHolePx: 30 },
  { id: "women-skirt", outerTol: 28, stepTol: 9, holeTol: 18, holeMaxYRatio: 0.24, softBand: 14, minHolePx: 30 },
  { id: "women-coord-set", outerTol: 62, stepTol: 18, holeTol: 26, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  // Boys (12 types)
  { id: "boys-t-shirt", outerTol: 26, stepTol: 8, holeTol: 22, holeMaxYRatio: 0.30, softBand: 14, minHolePx: 30 },
  { id: "boys-shirt", outerTol: 68, stepTol: 22, holeTol: 24, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "boys-polo", outerTol: 76, stepTol: 22, holeTol: 18, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "boys-hoodie", outerTol: 22, stepTol: 5, holeTol: 12, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "boys-sweatshirt", outerTol: 58, stepTol: 20, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "boys-jacket", outerTol: 26, stepTol: 8, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "boys-kurta-set", outerTol: 76, stepTol: 24, holeTol: 24, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "boys-jeans", outerTol: 56, stepTol: 18, holeTol: 18, holeMaxYRatio: 0.22, softBand: 14, minHolePx: 30 },
  { id: "boys-joggers", outerTol: 28, stepTol: 9, holeTol: 18, holeMaxYRatio: 0.22, softBand: 14, minHolePx: 30 },
  { id: "boys-shorts", outerTol: 60, stepTol: 18, holeTol: 18, holeMaxYRatio: 0.26, softBand: 14, minHolePx: 30 },
  { id: "boys-dungarees", outerTol: 60, stepTol: 18, holeTol: 24, holeMaxYRatio: 0.28, softBand: 14, minHolePx: 30 },
  { id: "boys-night-suit", outerTol: 58, stepTol: 18, holeTol: 20, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  // Girls (12 types)
  { id: "girls-top", outerTol: 54, stepTol: 18, holeTol: 20, holeMaxYRatio: 0.28, softBand: 14, minHolePx: 30 },
  { id: "girls-t-shirt", outerTol: 20, stepTol: 5, holeTol: 14, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "girls-frock", outerTol: 28, stepTol: 9, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "girls-party-dress", outerTol: 26, stepTol: 8, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "girls-lehenga", outerTol: 26, stepTol: 8, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "girls-kurti-set", outerTol: 28, stepTol: 9, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "girls-hoodie", outerTol: 26, stepTol: 8, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "girls-jacket", outerTol: 26, stepTol: 8, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "girls-jeans", outerTol: 28, stepTol: 9, holeTol: 18, holeMaxYRatio: 0.22, softBand: 14, minHolePx: 30 },
  { id: "girls-leggings", outerTol: 28, stepTol: 9, holeTol: 18, holeMaxYRatio: 0.22, softBand: 14, minHolePx: 30 },
  { id: "girls-skirt", outerTol: 28, stepTol: 9, holeTol: 18, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
  { id: "girls-night-suit", outerTol: 28, stepTol: 9, holeTol: 16, holeMaxYRatio: 0.25, softBand: 14, minHolePx: 30 },
];

function colorDist(r1, g1, b1, r2, g2, b2) {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  // Slightly weighted perceptual RGB distance
  return Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11) * 1.732;
}

function estimateBgColor(data, w, h, ch) {
  const rs = [];
  const gs = [];
  const bs = [];
  const push = (x, y) => {
    const i = (y * w + x) * ch;
    rs.push(data[i]);
    gs.push(data[i + 1]);
    bs.push(data[i + 2]);
  };
  const step = Math.max(1, Math.floor(Math.min(w, h) / 60));
  for (let x = 0; x < w; x += step) {
    push(x, 2);
    push(x, h - 3);
  }
  for (let y = 0; y < h; y += step) {
    push(2, y);
    push(w - 3, y);
  }
  rs.sort((a, b) => a - b);
  gs.sort((a, b) => a - b);
  bs.sort((a, b) => a - b);
  const mid = Math.floor(rs.length / 2);
  return [rs[mid], gs[mid], bs[mid]];
}

async function processItem(item) {
  const candidates = [".png", ".jpg", ".jpeg", ".webp"].map((ext) =>
    path.join(photosDir, `${item.id}${ext}`)
  );
  const inputPath = candidates.find((p) => existsSync(p));
  if (!inputPath) {
    console.log(`[${item.id}] skipped (not yet in assets/photos/)`);
    return null;
  }

  const { data: rawData, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: w, height: h, channels: ch } = info;
  const data = Buffer.from(rawData);
  const [bgR, bgG, bgB] = estimateBgColor(data, w, h, ch);
  console.log(`[${item.id}] ${w}x${h} bg=(${bgR},${bgG},${bgB})`);

  // Also sample local border distance map for subtle gradient robustness
  const distField = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const p = i * ch;
    let d = colorDist(data[p], data[p + 1], data[p + 2], bgR, bgG, bgB);
    // Protect faint pale-lime tie-dye highlights on the graphic tee from matching neutral grey backdrop
    if (item.id === "graphic-tee" && data[p + 1] - data[p + 2] > 10) {
      d += 28;
    }
    // Protect warm cream cotton on the sweatshirt while letting cool-grey studio gradient/shadow clear
    if (item.id === "cream-sweatshirt" && data[p] - data[p + 2] > 14 && data[p] > 165) {
      d += 95;
    }
    // Protect powder-blue cotton highlights on women's shirt from matching neutral light-grey backdrop
    if (item.id === "women-shirt" && data[p + 2] - data[p] > 10) {
      d += 60;
    }
    // Protect sage-green cotton on women's kurti while stripping neutral grey drop shadow
    if (item.id === "women-kurti" && data[p + 1] - data[p + 2] > 9 && data[p + 1] >= data[p]) {
      d += 85;
    }
    // Protect warm beige linen on women's co-ord set while clearing cool-grey studio gradient
    if (item.id === "women-coord-set" && data[p] - data[p + 2] > 10 && data[p] > 110) {
      d += 95;
    }
    // Protect soft lilac fabric on girls' t-shirt against grey studio background
    if (item.id === "girls-t-shirt" && (data[p + 2] - data[p + 1] > 7 || data[p] - data[p + 1] > 7)) {
      d += 90;
    }
    distField[i] = d;
  }

  // 1) Perimeter BFS flood-fill (handles solid outer studio backdrop)
  const isBg = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const trySeed = (x, y) => {
    const idx = y * w + x;
    if (isBg[idx]) return;
    if (distField[idx] <= item.outerTol) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    trySeed(x, 0);
    trySeed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    trySeed(0, y);
    trySeed(w - 1, y);
  }

  // Allow gradual shade transitions across slightly vignetted studio backdrops
  const LOCAL_STEP_TOL = item.stepTol;
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx / w) | 0;
    const p = idx * ch;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];

    const neighbors = [
      x > 0 ? idx - 1 : -1,
      x < w - 1 ? idx + 1 : -1,
      y > 0 ? idx - w : -1,
      y < h - 1 ? idx + w : -1,
    ];
    for (let n = 0; n < 4; n++) {
      const ni = neighbors[n];
      if (ni < 0 || isBg[ni]) continue;
      const np = ni * ch;
      const stepD = colorDist(r, g, b, data[np], data[np + 1], data[np + 2]);
      if (distField[ni] <= item.outerTol || (stepD <= LOCAL_STEP_TOL && distField[ni] <= item.outerTol + 10)) {
        isBg[ni] = 1;
        queue[tail++] = ni;
      }
    }
  }

  // 2) Clear enclosed background pockets only within holeMaxYRatio
  // (hanger loop/triangle, and trouser inner gaps — never garment stripes or folds)
  const visited = new Uint8Array(w * h);
  const maxHoleY = Math.floor(h * item.holeMaxYRatio);
  for (let i = 0; i < w * maxHoleY; i++) {
    if (isBg[i] || visited[i] || distField[i] > item.holeTol) continue;
    let qh = 0;
    let qt = 0;
    const comp = [];
    queue[qt++] = i;
    visited[i] = 1;
    let sumD = 0;
    let touchesBelow = false;

    while (qh < qt) {
      const idx = queue[qh++];
      comp.push(idx);
      sumD += distField[idx];
      const x = idx % w;
      const y = (idx / w) | 0;
      if (y > maxHoleY) touchesBelow = true;
      const neighbors = [
        x > 0 ? idx - 1 : -1,
        x < w - 1 ? idx + 1 : -1,
        y > 0 ? idx - w : -1,
        y < h - 1 ? idx + w : -1,
      ];
      for (let n = 0; n < 4; n++) {
        const ni = neighbors[n];
        if (ni < 0 || isBg[ni] || visited[ni]) continue;
        if (distField[ni] <= item.holeTol + 4) {
          visited[ni] = 1;
          queue[qt++] = ni;
        }
      }
    }

    const avgD = sumD / comp.length;
    const avgLimit = item.holeTol * (item.holeAvgRatio ?? 0.78);
    // For trousers, also avoid accidentally clearing the silver metal clips
    if (!touchesBelow && comp.length >= item.minHolePx && avgD <= avgLimit) {
      for (let k = 0; k < comp.length; k++) {
        isBg[comp[k]] = 1;
      }
    }
  }

  // Special cleanup for cream sweatshirt: clear the dark studio drop shadow below the hanger
  if (item.id === "cream-sweatshirt") {
    for (let y = Math.floor(h * 0.24); y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (isBg[idx]) continue;
        const p = idx * ch;
        const r = data[p], g = data[p + 1], b = data[p + 2];
        // Drop shadow is dark/cool grey (< 138 lum, low saturation); cream cotton is bright & warm
        if (Math.max(r, g, b) < 142 && Math.max(r, g, b) - Math.min(r, g, b) < 22) {
          isBg[idx] = 1;
        }
      }
    }
    // Also clear tiny cool-grey shadow dot under the hanger arch
    for (let y = Math.floor(h * 0.18); y < Math.floor(h * 0.26); y++) {
      for (let x = Math.floor(w * 0.42); x < Math.floor(w * 0.58); x++) {
        const idx = y * w + x;
        if (isBg[idx]) continue;
        const p = idx * ch;
        const r = data[p], g = data[p + 1], b = data[p + 2];
        if (r > 110 && r < 185 && Math.abs(r - b) < 16) {
          isBg[idx] = 1;
        }
      }
    }
  }

  // Clear dark cool-grey studio shadow patch on lower right of women's co-ord set
  if (item.id === "women-coord-set") {
    for (let y = Math.floor(h * 0.45); y < h; y++) {
      for (let x = Math.floor(w * 0.64); x < w; x++) {
        const idx = y * w + x;
        if (isBg[idx]) continue;
        const p = idx * ch;
        if (data[p] - data[p + 2] < 9) {
          isBg[idx] = 1;
        }
      }
    }
  }

  // Clear smooth lower-left studio gradient corner on boys' heather-grey hoodie
  if (item.id === "boys-hoodie") {
    for (let y = Math.floor(h * 0.50); y < h; y++) {
      for (let x = 0; x < Math.floor(w * 0.30); x++) {
        const idx = y * w + x;
        if (isBg[idx]) continue;
        const p = idx * ch;
        const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
        const sat = Math.max(data[p], data[p + 1], data[p + 2]) - Math.min(data[p], data[p + 1], data[p + 2]);
        // Only clear smooth bright-neutral backdrop pixels outside the darker textured sleeve
        if (x < w * 0.145 && lum > 175 && sat < 8) isBg[idx] = 1;
        else if (y > h * 0.72 && lum > 186 && sat < 8) isBg[idx] = 1;
        else if (y > h * 0.85 && x < w * 0.29 && lum > 178 && sat < 8) isBg[idx] = 1;
      }
    }
  }

  // Keep only the single largest foreground connected component on items with detached corner shadow blobs
  if (item.id === "boys-hoodie" || item.id === "girls-t-shirt") {
    const visited = new Uint8Array(w * h);
    const bfs = new Int32Array(w * h);
    let bestCount = 0;
    let bestList = null;
    for (let i = 0; i < w * h; i++) {
      if (isBg[i] || visited[i]) continue;
      let qh = 0;
      let qt = 0;
      bfs[qt++] = i;
      visited[i] = 1;
      while (qh < qt) {
        const cur = bfs[qh++];
        const cx = cur % w;
        const cy = (cur - cx) / w;
        if (cx > 0 && !isBg[cur - 1] && !visited[cur - 1]) { visited[cur - 1] = 1; bfs[qt++] = cur - 1; }
        if (cx < w - 1 && !isBg[cur + 1] && !visited[cur + 1]) { visited[cur + 1] = 1; bfs[qt++] = cur + 1; }
        if (cy > 0 && !isBg[cur - w] && !visited[cur - w]) { visited[cur - w] = 1; bfs[qt++] = cur - w; }
        if (cy < h - 1 && !isBg[cur + w] && !visited[cur + w]) { visited[cur + w] = 1; bfs[qt++] = cur + w; }
      }
      if (qt > bestCount) {
        bestCount = qt;
        bestList = bfs.slice(0, qt);
      }
    }
    if (bestList) {
      isBg.fill(1);
      for (let k = 0; k < bestList.length; k++) isBg[bestList[k]] = 0;
    }
  }

  // Clear bright backdrop rectangle trapped inside clip-hanger wire frame (skirt / trousers / shorts)
  if (item.id === "women-skirt") {
    for (let y = Math.floor(h * 0.21); y < Math.floor(h * 0.29); y++) {
      for (let x = Math.floor(w * 0.28); x < Math.floor(w * 0.72); x++) {
        const idx = y * w + x;
        if (isBg[idx]) continue;
        const p = idx * ch;
        const r = data[p], g = data[p + 1], b = data[p + 2];
        if (Math.min(r, g, b) > 215 && Math.max(r, g, b) - Math.min(r, g, b) < 12) {
          isBg[idx] = 1;
        }
      }
    }
  }

  // Special cleanup for trousers: remove faint neutral light-grey edge fringe right beside brown twill
  if (item.id === "wide-leg-trousers" || item.id === "olive-cargo-pants" || item.id === "women-kurti") {
    for (let y = Math.floor(h * 0.19); y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (isBg[idx]) continue;
        const p = idx * ch;
        const r = data[p], g = data[p + 1], b = data[p + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        // Strip bright neutral drop shadow (>165 luminance, very low saturation) while keeping sage/brown/olive
        if (item.id === "women-kurti" ? (maxC > 175 && g - b < 9 && maxC - minC < 16) : (y >= Math.floor(h * 0.24) && maxC > 165 && maxC - minC < 22)) {
          isBg[idx] = 1;
        }
      }
    }
  }

  // 3) Apply alpha mask + soft 2px anti-alias feather + edge color decontamination
  const alpha = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    alpha[i] = isBg[i] ? 0 : 255;
  }

  // Smooth boundary pixels near background
  const finalAlpha = new Uint8Array(alpha);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (isBg[idx]) continue;

      let nearBg = 0;
      if (isBg[idx - 1]) nearBg++;
      if (isBg[idx + 1]) nearBg++;
      if (isBg[idx - w]) nearBg++;
      if (isBg[idx + w]) nearBg++;

      if (nearBg > 0) {
        const d = distField[idx];
        if (d < item.outerTol + item.softBand) {
          const t = Math.max(0, Math.min(1, (d - item.outerTol * 0.35) / (item.outerTol * 0.65 + item.softBand)));
          finalAlpha[idx] = Math.round(t * 255);
        }
        // Defringe semi-transparent boundary pixels against estimated backdrop
        if (finalAlpha[idx] > 0 && finalAlpha[idx] < 245) {
          const a = finalAlpha[idx] / 255;
          const p = idx * ch;
          data[p] = Math.max(0, Math.min(255, Math.round((data[p] - bgR * (1 - a)) / Math.max(a, 0.25))));
          data[p + 1] = Math.max(0, Math.min(255, Math.round((data[p + 1] - bgG * (1 - a)) / Math.max(a, 0.25))));
          data[p + 2] = Math.max(0, Math.min(255, Math.round((data[p + 2] - bgB * (1 - a)) / Math.max(a, 0.25))));
        }
      }
    }
  }

  // Write alpha channel back
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const a = finalAlpha[idx];
      data[idx * ch + 3] = a;
      if (a > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Small safety padding around trimmed cutout bbox
  const pad = 8;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;

  // Estimate horizontal center of the hanger hook near the top 4% of the trimmed bbox
  let hookSumX = 0;
  let hookCount = 0;
  const hookBandEnd = Math.min(maxY, minY + Math.max(12, Math.floor(cropH * 0.05)));
  for (let y = minY; y <= hookBandEnd; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (finalAlpha[y * w + x] > 80) {
        hookSumX += x - minX;
        hookCount++;
      }
    }
  }
  const hookXNorm = hookCount > 0 ? hookSumX / hookCount / cropW : 0.5;
  const hookYNorm = pad / cropH + 0.032; // slight offset down so hook apex curls over the rail bar

  const outPath = path.join(outDir, `${item.id}.webp`);
  const resized = await sharp(data, { raw: { width: w, height: h, channels: ch } })
    .extract({ left: minX, top: minY, width: cropW, height: cropH })
    .resize({ height: 1100, withoutEnlargement: true })
    .webp({ quality: 90, alphaQuality: 96, effort: 5 })
    .toFile(outPath);

  console.log(
    `[${item.id}] saved ${outPath} (${resized.width}x${resized.height}, ${(resized.size / 1024).toFixed(1)} KB, hookX=${hookXNorm.toFixed(3)})`
  );

  return {
    id: item.id,
    path: `/garments/${item.id}.webp`,
    width: resized.width,
    height: resized.height,
    aspect: Number((resized.width / resized.height).toFixed(4)),
    hookX: Number(hookXNorm.toFixed(4)),
    hookY: Number(hookYNorm.toFixed(4)),
  };
}

const results = {};
for (const item of ITEMS) {
  const res = await processItem(item);
  if (res) results[item.id] = res;
}
writeFileSync(metaOutPath, JSON.stringify(results, null, 2) + "\n", "utf8");
console.log(`Cutout metadata saved to ${metaOutPath} (${Object.keys(results).length} ready)`);
