import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const GARMENTS_DIR = path.resolve("public/garments");
const OUT_DIR = path.resolve("public/garments/variants");
const MANIFEST_PATH = path.resolve("src/data/colorVariants.json");
const PROOF_PATH = path.resolve("screenshots/check-color-variants.png");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(PROOF_PATH), { recursive: true });

// Plain solid-colour garments ONLY (printed, striped, tie-dye, bordered, panel, washed denim skipped!)
const SPECS = [
  {
    cutoutKey: "white-button-shirt",
    type: "top",
    hangerMaxY: 0.2,
    hangerMaxLum: 0.34,
    hangerMaxSat: 0.22,
    variants: [
      { id: "powder-blue", name: "Powder Blue", hex: "#9CB4CA", rgb: [164, 190, 214], gamma: 1.15 },
      { id: "sage", name: "Sage", hex: "#8FA191", rgb: [148, 169, 150], gamma: 1.15 },
      { id: "sand", name: "Sand", hex: "#CBBCA4", rgb: [208, 193, 168], gamma: 1.15 },
      { id: "charcoal", name: "Charcoal", hex: "#3B3E44", rgb: [72, 76, 84], gamma: 1.35 },
    ],
  },
  {
    cutoutKey: "men-polo",
    type: "top",
    hangerMaxY: 0.19,
    hangerMaxLum: 0.22,
    hangerMaxSat: 0.18,
    variants: [
      { id: "navy", name: "Navy", hex: "#24334C", rgb: [40, 58, 92], gamma: 1.12 },
      { id: "burgundy", name: "Burgundy", hex: "#642632", rgb: [112, 42, 56], gamma: 1.1 },
      { id: "charcoal", name: "Charcoal", hex: "#373A40", rgb: [64, 67, 74], gamma: 1.05 },
      { id: "stone", name: "Stone", hex: "#B3ADA1", rgb: [184, 178, 166], lift: true },
    ],
  },
  {
    cutoutKey: "hoodie",
    type: "dark-top",
    // Hood opening & hanger sit cleanly inside top 19% center box
    variants: [
      { id: "bone", name: "Bone", hex: "#E5E2D9", rgb: [216, 210, 198], lift: true },
      { id: "stone", name: "Stone", hex: "#9E9B95", rgb: [152, 149, 142], lift: true },
      { id: "forest", name: "Forest", hex: "#2A3E32", rgb: [50, 82, 63], lift: true },
      { id: "crimson", name: "Crimson", hex: "#6B2229", rgb: [122, 42, 50], lift: true },
    ],
  },
  {
    cutoutKey: "cream-sweatshirt",
    type: "top",
    hangerMaxY: 0.18,
    hangerMaxLum: 0.34,
    hangerMaxSat: 0.22,
    variants: [
      { id: "charcoal", name: "Charcoal", hex: "#3A3C42", rgb: [70, 72, 80], gamma: 1.25 },
      { id: "sage", name: "Sage", hex: "#859988", rgb: [134, 158, 138], gamma: 1.15 },
      { id: "navy", name: "Navy", hex: "#2A3A55", rgb: [48, 66, 98], gamma: 1.2 },
      { id: "rust", name: "Rust", hex: "#9B563E", rgb: [164, 92, 66], gamma: 1.15 },
    ],
  },
  {
    cutoutKey: "men-kurta",
    type: "top",
    hangerMaxY: 0.15,
    hangerMaxLum: 0.32,
    hangerMaxSat: 0.2,
    variants: [
      { id: "sage", name: "Sage", hex: "#8EA090", rgb: [145, 166, 148], gamma: 1.15 },
      { id: "sky-blue", name: "Sky Blue", hex: "#8BA9C2", rgb: [142, 174, 200], gamma: 1.15 },
      { id: "sandstone", name: "Sandstone", hex: "#C7A984", rgb: [204, 172, 134], gamma: 1.15 },
      { id: "navy", name: "Navy", hex: "#2B3C57", rgb: [52, 72, 102], gamma: 1.2 },
    ],
  },
  {
    cutoutKey: "olive-cargo-pants",
    type: "bottom",
    hangerMaxY: 0.16,
    hangerMaxLum: 0.28,
    hangerMaxSat: 0.22,
    variants: [
      { id: "charcoal", name: "Charcoal", hex: "#383A40", rgb: [64, 67, 74], gamma: 1.15 },
      { id: "khaki", name: "Khaki", hex: "#B6A484", rgb: [188, 170, 138], gamma: 1.05 },
      { id: "slate-blue", name: "Slate Blue", hex: "#4D6073", rgb: [82, 102, 124], gamma: 1.15 },
    ],
  },
  {
    cutoutKey: "wide-leg-trousers",
    type: "bottom",
    hangerMaxY: 0.15,
    hangerMaxLum: 0.26,
    hangerMaxSat: 0.22,
    variants: [
      { id: "charcoal", name: "Charcoal", hex: "#36383E", rgb: [64, 66, 73], gamma: 1.15 },
      { id: "navy", name: "Navy", hex: "#29384F", rgb: [46, 62, 88], gamma: 1.15 },
      { id: "beige", name: "Beige", hex: "#C8BBA4", rgb: [204, 190, 166], lift: true },
    ],
  },
  {
    cutoutKey: "beige-shorts",
    type: "bottom",
    hangerMaxY: 0.23,
    hangerMaxLum: 0.34,
    hangerMaxSat: 0.22,
    variants: [
      { id: "olive", name: "Olive", hex: "#596248", rgb: [96, 106, 78], gamma: 1.15 },
      { id: "navy", name: "Navy", hex: "#283750", rgb: [46, 64, 92], gamma: 1.2 },
      { id: "charcoal", name: "Charcoal", hex: "#383A40", rgb: [66, 69, 76], gamma: 1.2 },
    ],
  },
  {
    cutoutKey: "women-shirt",
    type: "top",
    hangerMaxY: 0.2,
    hangerMaxLum: 0.32,
    hangerMaxSat: 0.22,
    variants: [
      { id: "cream", name: "Cream", hex: "#EAE3D5", rgb: [228, 220, 206], gamma: 1.1 },
      { id: "sage", name: "Sage", hex: "#8FA191", rgb: [148, 168, 150], gamma: 1.15 },
      { id: "blush", name: "Blush", hex: "#D6A8A9", rgb: [216, 170, 172], gamma: 1.15 },
      { id: "charcoal", name: "Charcoal", hex: "#3D4047", rgb: [72, 76, 84], gamma: 1.25 },
    ],
  },
  {
    cutoutKey: "women-kurti",
    type: "top",
    hangerMaxY: 0.2,
    hangerMaxLum: 0.42,
    hangerMaxSat: 0.22,
    variants: [
      { id: "dusty-rose", name: "Dusty Rose", hex: "#BD888A", rgb: [192, 138, 140], gamma: 1.12 },
      { id: "mustard", name: "Mustard", hex: "#C89B42", rgb: [204, 156, 68], gamma: 1.1 },
      { id: "ivory", name: "Ivory", hex: "#EAE3D4", rgb: [228, 220, 204], gamma: 1.02 },
      { id: "navy", name: "Navy", hex: "#283750", rgb: [48, 66, 98], gamma: 1.2 },
    ],
  },
  {
    cutoutKey: "women-dress",
    type: "top",
    hangerMaxY: 0.16,
    hangerMaxLum: 0.3,
    hangerMaxSat: 0.22,
    variants: [
      { id: "olive", name: "Olive", hex: "#5A654A", rgb: [98, 110, 82], gamma: 1.12 },
      { id: "navy", name: "Navy", hex: "#2A3952", rgb: [48, 66, 96], gamma: 1.15 },
      { id: "cream", name: "Cream", hex: "#E5DDCE", rgb: [222, 212, 196], lift: true },
      { id: "charcoal", name: "Charcoal", hex: "#3B3D43", rgb: [68, 70, 78], gamma: 1.15 },
    ],
  },
  {
    cutoutKey: "women-hoodie",
    type: "top",
    hangerMaxY: 0.2,
    hangerMaxLum: 0.3,
    hangerMaxSat: 0.22,
    variants: [
      { id: "charcoal", name: "Charcoal", hex: "#393B41", rgb: [68, 70, 78], gamma: 1.2 },
      { id: "cream", name: "Cream", hex: "#E8E1D3", rgb: [226, 218, 204], gamma: 1.05 },
      { id: "sage", name: "Sage", hex: "#8A9E8D", rgb: [142, 164, 146], gamma: 1.12 },
      { id: "navy", name: "Navy", hex: "#283750", rgb: [48, 66, 96], gamma: 1.2 },
    ],
  },
  {
    cutoutKey: "women-palazzo",
    type: "bottom",
    hangerMaxY: 0.15,
    hangerMaxLum: 0.34,
    hangerMaxSat: 0.22,
    variants: [
      { id: "charcoal", name: "Charcoal", hex: "#3A3C42", rgb: [68, 72, 78], gamma: 1.25 },
      { id: "olive", name: "Olive", hex: "#5C664C", rgb: [98, 108, 82], gamma: 1.15 },
      { id: "dusty-rose", name: "Dusty Rose", hex: "#C28E90", rgb: [198, 146, 148], gamma: 1.15 },
      { id: "navy", name: "Navy", hex: "#2A3A54", rgb: [48, 66, 96], gamma: 1.2 },
    ],
  },
  {
    cutoutKey: "women-skirt",
    type: "dark-bottom",
    variants: [
      { id: "beige", name: "Beige", hex: "#CBBCA4", rgb: [204, 190, 166], lift: true },
      { id: "burgundy", name: "Burgundy", hex: "#6B2634", rgb: [120, 46, 62], lift: true },
      { id: "olive", name: "Olive", hex: "#5A654A", rgb: [98, 110, 82], lift: true },
      { id: "navy", name: "Navy", hex: "#2B3C59", rgb: [54, 74, 108], lift: true },
    ],
  },
  {
    cutoutKey: "women-coord-set",
    type: "top",
    hangerMaxY: 0.16,
    hangerMaxLum: 0.34,
    hangerMaxSat: 0.22,
    variants: [
      { id: "sage", name: "Sage", hex: "#8EA090", rgb: [145, 166, 148], gamma: 1.15 },
      { id: "charcoal", name: "Charcoal", hex: "#3B3D43", rgb: [68, 72, 78], gamma: 1.2 },
      { id: "terracotta", name: "Terracotta", hex: "#B0644E", rgb: [182, 104, 82], gamma: 1.15 },
    ],
  },
  {
    cutoutKey: "boys-t-shirt",
    type: "top",
    hangerMaxY: 0.21,
    hangerMaxLum: 0.3,
    hangerMaxSat: 0.22,
    variants: [
      { id: "sage", name: "Sage", hex: "#899E8C", rgb: [142, 164, 144], gamma: 1.12 },
      { id: "charcoal", name: "Charcoal", hex: "#3A3C42", rgb: [68, 72, 78], gamma: 1.2 },
      { id: "cream", name: "Cream", hex: "#E9E1D2", rgb: [228, 220, 206], gamma: 1.05 },
      { id: "mustard", name: "Mustard", hex: "#C89B3C", rgb: [204, 156, 62], gamma: 1.1 },
    ],
  },
];

function clamp(v, lo = 0, hi = 255) {
  return v < lo ? lo : v > hi ? hi : v;
}

function getSat(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

function getLum(r, g, b) {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function findHookEndY(data, w, h, maxFraction = 0.12) {
  // Scan down from top to find where narrow hanger hook meets wider shoulder/bar
  const maxY = Math.floor(h * maxFraction);
  for (let y = 0; y < maxY; y++) {
    let count = 0;
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 100) count++;
    }
    if (count > w * 0.28) return y;
  }
  return Math.floor(h * 0.08);
}

function buildFabricMask(data, w, h, spec) {
  const mask = new Float32Array(w * h); // 1 = fabric, 0 = hanger/hook/transparent
  const isHookZone = findHookEndY(data, w, h, 0.16);

  if (spec.type === "dark-top") {
    // Hoodie: keep silver hook (above ~0.105*h) and dark matte hanger arc inside hood opening untouched
    const hookCut = Math.floor(h * 0.105);
    const arcY = Math.floor(h * 0.2);
    const cx = w * 0.5;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        if (data[p + 3] < 40) continue;
        if (y < hookCut) continue;
        // Inside center hanger bar wedge above collar
        const dx = Math.abs(x - cx) / w;
        if (y < arcY && dx < 0.15) {
          const lum = getLum(data[p], data[p + 1], data[p + 2]);
          const sat = getSat(data[p], data[p + 1], data[p + 2]);
          if (y < h * 0.155 && sat < 0.18 && lum < 0.36) continue;
        }
        // Keep shiny metallic hook pixels anywhere in top 14%
        if (y < h * 0.145) {
          const lum = getLum(data[p], data[p + 1], data[p + 2]);
          const sat = getSat(data[p], data[p + 1], data[p + 2]);
          if (lum > 0.35 && sat < 0.12) continue;
        }
        mask[idx] = 1;
      }
    }
    return mask;
  }

  if (spec.type === "dark-bottom") {
    // Skirt: clip hanger bar sits completely above waistband!
    // Detect waistband as first row where opaque width exceeds 42% of image width
    let waistY = Math.floor(h * 0.13);
    for (let y = Math.floor(h * 0.06); y < Math.floor(h * 0.26); y++) {
      let count = 0;
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 140) count++;
      }
      if (count > w * 0.44) {
        waistY = y + 14;
        break;
      }
    }
    for (let y = waistY; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (data[idx * 4 + 3] >= 40) mask[idx] = 1;
      }
    }
    return mask;
  }

  // Standard light/mid/colored top or clip-hanger bottom:
  // Mask out dark neutral hanger & shiny silver hook in upper zone
  const maxY = Math.floor(h * (spec.hangerMaxY ?? 0.19));
  const maxLum = spec.hangerMaxLum ?? 0.32;
  const maxSat = spec.hangerMaxSat ?? 0.22;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (data[p + 3] < 40) continue;

      if (y < isHookZone) {
        // Silver wire hook check
        const sat = getSat(data[p], data[p + 1], data[p + 2]);
        const lum = getLum(data[p], data[p + 1], data[p + 2]);
        if (sat < 0.2 && (lum < maxLum || lum > 0.45)) continue;
      }

      if (y < maxY) {
        const lum = getLum(data[p], data[p + 1], data[p + 2]);
        const sat = getSat(data[p], data[p + 1], data[p + 2]);
        // Matte black hanger bar, shoulders, and clips
        if (lum < maxLum && sat < maxSat) continue;
        // Shiny chrome clips / hook tips in upper zone
        if (y < h * 0.11 && sat < 0.16 && lum > 0.52) continue;
      }

      mask[idx] = 1;
    }
  }

  // Bottom clip hangers: strip waistband top strip if thin metal bar sits above it
  if (spec.type === "bottom") {
    let waistY = 0;
    for (let y = Math.floor(h * 0.05); y < Math.floor(h * 0.22); y++) {
      let count = 0;
      let fabricCount = 0;
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (data[idx * 4 + 3] > 140) count++;
        if (mask[idx] > 0.5) fabricCount++;
      }
      if (count > w * 0.4 && fabricCount > count * 0.55) {
        waistY = y;
        break;
      }
    }
    if (waistY > 0) {
      waistY = Math.min(h - 1, waistY + 8);
      for (let y = 0; y < waistY; y++) {
        for (let x = 0; x < w; x++) mask[y * w + x] = 0;
      }
    }
  }

  return mask;
}

function measureLuminanceStats(data, mask) {
  const sample = [];
  for (let i = 0; i < mask.length; i += 4) {
    if (mask[i] > 0.5 && data[i * 4 + 3] > 200) {
      const p = i * 4;
      sample.push(getLum(data[p], data[p + 1], data[p + 2]));
    }
  }
  sample.sort((a, b) => a - b);
  if (sample.length === 0) return { p5: 0.1, med: 0.5, p95: 0.9 };
  return {
    p5: sample[Math.floor(sample.length * 0.05)],
    med: sample[Math.floor(sample.length * 0.5)],
    p95: sample[Math.floor(sample.length * 0.95)],
  };
}

function recolorBuffer(srcData, w, h, mask, stats, variant) {
  const out = Buffer.from(srcData);
  const [tr, tg, tb] = variant.rgb;
  const gamma = variant.gamma ?? 1.12;
  const safeMed = Math.max(0.08, stats.med);
  const span = Math.max(0.08, stats.p95 - stats.p5);

  for (let i = 0; i < mask.length; i++) {
    const m = mask[i];
    if (m <= 0) continue;
    const p = i * 4;
    const a = srcData[p + 3];
    if (a < 25) continue;

    const r = srcData[p];
    const g = srcData[p + 1];
    const b = srcData[p + 2];
    const lum = getLum(r, g, b);

    let factor;
    if (variant.lift) {
      // Dark-to-light or mid-to-light: preserve natural micro-folds cleanly without clipping
      const norm = Math.max(0, Math.min(1, (lum - stats.p5) / span));
      factor = 0.52 + Math.pow(norm, 0.9) * 0.62;
    } else {
      // Standard luminance-preserving colour transfer
      const ratio = lum / safeMed;
      factor = Math.max(0.14, Math.min(1.36, Math.pow(Math.max(0.01, ratio), gamma)));
    }

    let nr = tr * factor;
    let ng = tg * factor;
    let nb = tb * factor;

    // Gentle highlight sheen lift for dark targets so folds remain crisp & realistic
    if (!variant.lift && lum > stats.p95 * 0.96 && getLum(tr, tg, tb) < 0.4) {
      const lift = (lum - stats.p95 * 0.96) * 90;
      nr += lift;
      ng += lift;
      nb += lift;
    }

    out[p] = Math.round(clamp(r * (1 - m) + nr * m));
    out[p + 1] = Math.round(clamp(g * (1 - m) + ng * m));
    out[p + 2] = Math.round(clamp(b * (1 - m) + nb * m));
  }

  return out;
}

async function main() {
  const manifest = {};
  const proofRows = [];

  for (const spec of SPECS) {
    const inputPath = path.join(GARMENTS_DIR, `${spec.cutoutKey}.webp`);
    if (!fs.existsSync(inputPath)) {
      console.warn(`Skipping missing cutout: ${spec.cutoutKey}`);
      continue;
    }

    const { data, info } = await sharp(inputPath)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { width, height } = info;
    const mask = buildFabricMask(data, width, height, spec);
    const stats = measureLuminanceStats(data, mask);
    console.log(
      `${spec.cutoutKey} (${width}x${height}) p5=${stats.p5.toFixed(2)} med=${stats.med.toFixed(2)} p95=${stats.p95.toFixed(2)}`
    );

    manifest[spec.cutoutKey] = {};
    const rowItems = [{ label: "ORIGINAL", buf: await sharp(inputPath).resize(150, 200, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer() }];

    for (const v of spec.variants) {
      const outName = `${spec.cutoutKey}--${v.id}.webp`;
      const outPath = path.join(OUT_DIR, outName);
      const recolored = recolorBuffer(data, width, height, mask, stats, v);
      await sharp(recolored, { raw: { width, height, channels: 4 } })
        .webp({ quality: 86, alphaQuality: 92 })
        .toFile(outPath);

      manifest[spec.cutoutKey][v.id] = `/garments/variants/${outName}`;
      rowItems.push({
        label: v.name,
        buf: await sharp(outPath).resize(150, 200, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer(),
      });
    }
    proofRows.push({ key: spec.cutoutKey, items: rowItems });
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  // Build proof contact sheet (5 cols x rows) on mid-grey studio tile
  const cols = 5;
  const tileW = 166;
  const tileH = 224;
  const sheetW = cols * tileW;
  const sheetH = proofRows.length * tileH;
  const composites = [];
  for (let r = 0; r < proofRows.length; r++) {
    const items = proofRows[r].items;
    for (let c = 0; c < Math.min(cols, items.length); c++) {
      composites.push({
        input: items[c].buf,
        left: c * tileW + 8,
        top: r * tileH + 12,
      });
    }
  }
  await sharp({
    create: { width: sheetW, height: sheetH, channels: 4, background: { r: 28, g: 26, b: 36, alpha: 1 } },
  })
    .composite(composites)
    .png()
    .toFile(PROOF_PATH);

  console.log(`Generated ${Object.keys(manifest).length} garment colour preview sets.`);
  console.log(`Manifest: ${MANIFEST_PATH}`);
  console.log(`Proof sheet: ${PROOF_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
