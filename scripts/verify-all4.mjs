import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "screenshots");
mkdirSync(outDir, { recursive: true });

const port = 3095;
const url = `http://127.0.0.1:${port}`;

const server = spawn(
  process.execPath,
  [path.join(root, "node_modules/next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", String(port)],
  { cwd: root, stdio: ["ignore", "pipe", "pipe"] }
);

async function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Timed out waiting for server");
}

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERT FAILED: ${msg}`);
}

const errors = [];

try {
  await waitForServer();

  const browser = await chromium.launch({
    headless: true,
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });

  // ===== DESKTOP 1440×900 =====
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });

  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForSelector("canvas", { timeout: 15000 });
  await page.waitForTimeout(2000);

  // Confirm ZERO age-based sizes or "Children's sizes by age" anywhere
  const homeBody = (await page.locator("body").textContent()) ?? "";
  assert(!homeBody.includes("2-3Y") && !homeBody.includes("by age"), "Age sizes must be removed");
  await page.screenshot({ path: path.join(outDir, "a4-desktop-men.png") });

  // Women section
  await page.getByRole("button", { name: /^Women$/i }).click();
  await page.waitForTimeout(1800);
  await page.screenshot({ path: path.join(outDir, "a4-desktop-women.png") });

  // Boys minimal Coming soon screen (no Browse Men/Women buttons, no age sizes!)
  await page.getByRole("button", { name: /Boys/i }).click();
  await page.waitForTimeout(500);
  const boysBody = (await page.locator("main").textContent()) ?? "";
  assert(!boysBody.includes("Browse Men"), "Remove Browse Men button");
  assert(!boysBody.includes("Browse Women"), "Remove Browse Women button");
  assert(!boysBody.includes("2-3Y") && !boysBody.includes("12-13Y"), "Remove age sizes from Boys");
  assert(!boysBody.toLowerCase().includes("by age"), "Remove 'by age' text from Boys");
  assert(boysBody.includes("Dungarees") && boysBody.includes("Kurta set"), "Missing Boys types");
  await page.screenshot({ path: path.join(outDir, "a4-desktop-boys.png") });

  // Girls minimal Coming soon screen
  await page.getByRole("button", { name: /Girls/i }).click();
  await page.waitForTimeout(500);
  const girlsBody = (await page.locator("main").textContent()) ?? "";
  assert(!girlsBody.includes("Browse Men") && !girlsBody.includes("Browse Women"), "Remove Browse buttons from Girls");
  assert(!girlsBody.includes("2-3Y") && !girlsBody.toLowerCase().includes("by age"), "Remove age sizes from Girls");
  assert(girlsBody.includes("Lehenga") && girlsBody.includes("Frock"), "Missing Girls types");
  await page.screenshot({ path: path.join(outDir, "a4-desktop-girls.png") });

  // ===== MOBILE 360×800 =====
  const mCtx = await browser.newContext({
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mPage = await mCtx.newPage();
  mPage.on("pageerror", (e) => errors.push(`mobile pageerror: ${e.message}`));
  mPage.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`mobile console.error: ${msg.text()}`);
  });

  await mPage.goto(url, { waitUntil: "networkidle" });
  await mPage.waitForSelector("canvas", { timeout: 15000 });
  await mPage.waitForTimeout(1800);
  await mPage.getByRole("button", { name: /Boys/i }).click();
  await mPage.waitForTimeout(450);
  await mPage.screenshot({ path: path.join(outDir, "a4-mobile-boys.png") });

  await mPage.getByRole("button", { name: /Girls/i }).click();
  await mPage.waitForTimeout(450);
  await mPage.screenshot({ path: path.join(outDir, "a4-mobile-girls.png") });

  await browser.close();
  console.log("ALL4_VERIFIED_OK");
  console.log("ERRORS:", errors.length ? errors : "NONE");
} finally {
  server.kill("SIGTERM");
}
