import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";

const MODELS_DIR = path.resolve("public/models-worn");
const MAX_BYTES = 2 * 1024 * 1024; // strictly under 2 MB

if (!ffmpegPath) {
  console.error("ffmpeg-static binary not found!");
  process.exit(1);
}

/**
 * Generates a smooth, silent 6-second H.264 MP4 from a model-worn portrait photo
 * using a gentle slow zoom (1.00 -> 1.12) and subtle vertical pan.
 * Guarantees output size strictly < 2 MB via automatic CRF step-up if needed.
 *
 * Usage:
 *   node scripts/make-model-video.mjs men-polo white-button-shirt women-dress
 *   (or with no args to process all images in public/models-worn/ missing an .mp4)
 */
function findImageForKey(key) {
  for (const ext of [".jpg", ".jpeg", ".png", ".webp"]) {
    const p = path.join(MODELS_DIR, `${key}${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function encodeVideo(inputPath, outputPath, crf) {
  // 6 seconds @ 30fps = 180 frames; smooth cosine-eased zoom + slight gentle upward pan
  const vf = [
    "scale=1440:1920:force_original_aspect_ratio=increase",
    "crop=1440:1920",
    "zoompan=z='1.0+0.12*(1-cos(PI*on/180))/2':x='iw/2-(iw/zoom/2)':y='(ih-ih/zoom)*(0.58-0.22*(on/180))':d=180:s=720x960:fps=30",
    "format=yuv420p",
  ].join(",");

  const args = [
    "-y",
    "-i",
    inputPath,
    "-vf",
    vf,
    "-t",
    "6",
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-profile:v",
    "main",
    "-crf",
    String(crf),
    "-movflags",
    "+faststart",
    outputPath,
  ];

  const res = spawnSync(ffmpegPath, args, { stdio: "pipe", encoding: "utf8" });
  if (res.status !== 0) {
    throw new Error(`ffmpeg failed (${res.status}): ${res.stderr.slice(-400)}`);
  }
  return fs.statSync(outputPath).size;
}

function processKey(key) {
  const inputPath = findImageForKey(key);
  if (!inputPath) {
    console.warn(`[skip] No image found for key: ${key}`);
    return null;
  }
  const outputPath = path.join(MODELS_DIR, `${key}.mp4`);

  let size = 0;
  for (const crf of [24, 27, 30, 34]) {
    size = encodeVideo(inputPath, outputPath, crf);
    if (size < MAX_BYTES) {
      console.log(
        `[video] ${key}.mp4 -> ${(size / 1024).toFixed(1)} KB (crf=${crf}, 6s silent, <2 MB)`
      );
      return { key, outputPath, bytes: size, crf };
    }
  }
  throw new Error(`${key}.mp4 exceeded 2 MB even at crf=34 (${size} bytes)`);
}

function main() {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
  let keys = process.argv.slice(2);
  if (keys.length === 0) {
    const files = fs.readdirSync(MODELS_DIR);
    keys = [
      ...new Set(
        files
          .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
          .map((f) => f.replace(/\.[^.]+$/, ""))
      ),
    ];
  }

  if (keys.length === 0) {
    console.log("No model images in public/models-worn/ yet.");
    return;
  }

  for (const key of keys) {
    processKey(key);
  }
}

main();
