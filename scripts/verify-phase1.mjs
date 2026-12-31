import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";

import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "screenshots");
mkdirSync(outDir, { recursive: true });

const port = 3099;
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
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error("Timed out waiting for Next.js server");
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

  // Desktop 1440×900
  const desktopCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await desktopCtx.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });

  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForSelector("canvas", { timeout: 15000 });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: path.join(outDir, "desktop-idle.png") });

  // Trigger focus/hover on White Striped Tank (button "01")
  await page.getByRole("button", { name: "01" }).click();
  await page.waitForTimeout(1600);
  await page.screenshot({ path: path.join(outDir, "desktop-active-tank.png") });

  // Trigger focus/hover on Acid Wash Tee (button "05")
  await page.getByRole("button", { name: "05" }).click();
  await page.waitForTimeout(1600);
  await page.screenshot({ path: path.join(outDir, "desktop-active-tee.png") });

  // Trigger focus/hover on Heavyweight Hoodie (button "06")
  await page.getByRole("button", { name: "06" }).click();
  await page.waitForTimeout(1600);
  await page.screenshot({ path: path.join(outDir, "desktop-active-hoodie.png") });

  // Mobile 360×800
  const mobileCtx = await browser.newContext({
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mPage = await mobileCtx.newPage();
  mPage.on("pageerror", (e) => errors.push(`mobile pageerror: ${e.message}`));
  mPage.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`mobile console.error: ${msg.text()}`);
  });
  await mPage.goto(url, { waitUntil: "networkidle" });
  await mPage.waitForSelector("canvas", { timeout: 15000 });
  await mPage.waitForTimeout(2600);
  await mPage.screenshot({ path: path.join(outDir, "mobile-idle.png") });

  // Mobile active piece (button "04" Mesh Drill Jersey)
  await mPage.getByRole("button", { name: "04" }).click();
  await mPage.waitForTimeout(1600);
  await mPage.screenshot({ path: path.join(outDir, "mobile-active.png") });

  await browser.close();

  console.log("SCREENSHOTS_DONE");
  console.log("ERRORS:", errors.length ? errors : "NONE");
} finally {
  server.kill("SIGTERM");
}
