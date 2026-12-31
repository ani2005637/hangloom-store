import * as THREE from "three";

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function finalizeTexture(
  key: string,
  canvas: HTMLCanvasElement,
  isColor = true,
  repeat = 2
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/** Subtle fabric weave bump texture for matte clothing materials. */
export function getFabricBumpTexture(): THREE.CanvasTexture {
  const key = "fabric-bump";
  const existing = textureCache.get(key);
  if (existing) return existing;

  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const checker = ((x >> 1) + (y >> 1)) % 2 === 0;
      const noise = ((x * 73 + y * 131) & 15) - 7;
      const val = Math.max(0, Math.min(255, (checker ? 142 : 114) + noise));
      ctx.fillStyle = `rgb(${val},${val},${val})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  return finalizeTexture(key, canvas, false, 6);
}

/** Ribbed knit bump map for hoodie hems, cuffs, and tank. */
export function getRibBumpTexture(): THREE.CanvasTexture {
  const key = "rib-bump";
  const existing = textureCache.get(key);
  if (existing) return existing;

  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  for (let x = 0; x < size; x++) {
    const wave = Math.round(128 + Math.sin((x / 8) * Math.PI * 2) * 58);
    ctx.fillStyle = `rgb(${wave},${wave},${wave})`;
    ctx.fillRect(x, 0, 1, size);
  }
  return finalizeTexture(key, canvas, false, 3);
}

/** Acid-lime & charcoal spiral tie-dye pattern for the placeholder graphic tee. */
export function getAcidWashTeeTexture(primaryHex: string, accentHex: string): THREE.CanvasTexture {
  const key = `acid-tee-${primaryHex}-${accentHex}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, size, size);

  const cx = size * 0.5;
  const cy = size * 0.48;

  // Radial organic spiral washes echoing a streetwear dye piece (zero text/logos)
  for (let i = 0; i < 6; i++) {
    const angleStart = (i / 6) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleStart);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let r = 8; r < 340; r += 10) {
      const twist = r * 0.014;
      const spread = r * 0.24;
      const x = Math.cos(twist) * r;
      const y = Math.sin(twist) * r + Math.sin(r * 0.08 + i) * 14 - spread * 0.35;
      ctx.lineTo(x, y);
    }
    for (let r = 340; r >= 8; r -= 10) {
      const twist = r * 0.014;
      const spread = r * 0.24;
      const x = Math.cos(twist) * r;
      const y = Math.sin(twist) * r + Math.sin(r * 0.07 + i * 2) * 10 + spread * 0.35;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.88;
    ctx.fill();
    ctx.restore();
  }

  // Soft dark wash blotches and highlights for cotton texture depth
  const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 240);
  grad.addColorStop(0, "rgba(255,255,255,0.22)");
  grad.addColorStop(0.5, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(18,22,12,0.32)");
  ctx.globalAlpha = 1;
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = finalizeTexture(key, canvas, true, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/** Subtle perforated mesh pattern for the athletic jersey. */
export function getMeshJerseyTexture(primaryHex: string, accentHex: string): THREE.CanvasTexture {
  const key = `mesh-jersey-${primaryHex}-${accentHex}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  for (let y = 2; y < size; y += 8) {
    const shift = (Math.floor(y / 8) % 2) * 4;
    for (let x = 2 + shift; x < size; x += 8) {
      ctx.beginPath();
      ctx.arc(x, y, 1.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Faint tonal sheen band
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fillRect(0, 0, size, 18);
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.08;
  ctx.fillRect(0, size * 0.44, size, 6);
  ctx.globalAlpha = 1;

  return finalizeTexture(key, canvas, true, 2);
}

/** Geometric diagonal stripe wash for the ribbed studio tank (no text/logos). */
export function getTankPrintTexture(primaryHex: string, accentHex: string): THREE.CanvasTexture {
  const key = `tank-print-${primaryHex}-${accentHex}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(size * 0.5, size * 0.5);
  ctx.rotate(-0.48);
  ctx.fillStyle = accentHex;

  const bands = [
    { y: -115, h: 18, a: 0.9 },
    { y: -82, h: 36, a: 0.95 },
    { y: -24, h: 12, a: 0.78 },
    { y: 12, h: 46, a: 0.94 },
    { y: 80, h: 20, a: 0.85 },
  ];
  for (const b of bands) {
    ctx.globalAlpha = b.a;
    ctx.fillRect(-380, b.y, 760, b.h);
  }
  ctx.restore();

  // Subtle vertical rib shading
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = "#000000";
  for (let x = 0; x < size; x += 6) {
    ctx.fillRect(x, 0, 2, size);
  }
  ctx.globalAlpha = 1;

  const tex = finalizeTexture(key, canvas, true, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}
