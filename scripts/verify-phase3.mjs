import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "screenshots");
mkdirSync(outDir, { recursive: true });

const port = 3097;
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
  await page.waitForTimeout(2400);

  // 1) Check Bag opens on desktop Rail
  await page.getByRole("button", { name: /Shopping bag/i }).click();
  await page.waitForTimeout(400);
  assert(await page.getByRole("dialog", { name: "Shopping bag" }).isVisible(), "Desktop rail Bag did not open");
  await page.getByRole("button", { name: "Close bag" }).click();
  await page.waitForTimeout(350);

  // 2) Screenshot items 1–6
  await page.screenshot({ path: path.join(outDir, "p3-desktop-rail-1to6.png") });

  // 3) Slide rail right to browse items 7–12
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: "Slide rail right" }).click();
    await page.waitForTimeout(550);
  }
  await page.waitForTimeout(1100);
  await page.screenshot({ path: path.join(outDir, "p3-desktop-rail-7to12.png") });

  // 4) Test filters: Jackets (2), Bottoms (3)
  await page.getByRole("button", { name: /Jackets/i }).click();
  await page.waitForTimeout(1300);
  await page.screenshot({ path: path.join(outDir, "p3-desktop-filter-jackets.png") });

  await page.getByRole("button", { name: /Bottoms/i }).click();
  await page.waitForTimeout(1300);
  await page.screenshot({ path: path.join(outDir, "p3-desktop-filter-bottoms.png") });

  // 5) Back to All -> select 10 Black Graphic Tee -> open Piece View
  await page.getByRole("button", { name: /All \(12\)/i }).click();
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: /10 Black Graphic Tee/i }).click();
  await page.waitForTimeout(900);
  await page.getByRole("button", { name: "View the piece" }).click();
  await page.waitForTimeout(1600);
  await page.screenshot({ path: path.join(outDir, "p3-desktop-black-tee.png") });

  // 6) Check Bag opens on desktop Piece View
  await page.getByRole("button", { name: /Shopping bag/i }).click();
  await page.waitForTimeout(400);
  assert(await page.getByRole("dialog", { name: "Shopping bag" }).isVisible(), "Desktop piece view Bag did not open");
  await page.getByRole("button", { name: "Close bag" }).click();
  await page.waitForTimeout(350);

  // 7) Pick size M -> Add to bag -> capture MID-ARC flying cutout + auto-opened drawer
  await page.getByRole("radio", { name: "M", exact: true }).click();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.waitForTimeout(320);
  await page.screenshot({ path: path.join(outDir, "p3-desktop-fly-midarc.png") });

  await page.waitForTimeout(1200);
  const bagBtnText = await page.getByRole("button", { name: /Shopping bag/i }).textContent();
  assert(bagBtnText?.includes("(1)"), `Expected Bag (1) after fly animation, got ${bagBtnText}`);
  assert(
    await page.getByRole("dialog", { name: "Shopping bag" }).isVisible(),
    "Bag drawer did not auto-open after fly animation"
  );
  const bagBody = await page.getByRole("dialog", { name: "Shopping bag" }).textContent();
  assert(bagBody?.includes("Black Graphic Tee"), "Bag missing Black Graphic Tee");
  await page.screenshot({ path: path.join(outDir, "p3-desktop-after-fly-bag.png") });

  // ===== MOBILE 360×800 =====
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
  await mPage.waitForTimeout(2200);

  // Check Bag opens on mobile Rail
  await mPage.getByRole("button", { name: /Shopping bag/i }).click();
  await mPage.waitForTimeout(400);
  assert(await mPage.getByRole("dialog", { name: "Shopping bag" }).isVisible(), "Mobile rail Bag did not open");
  await mPage.getByRole("button", { name: "Close bag" }).click();
  await mPage.waitForTimeout(350);

  await mPage.screenshot({ path: path.join(outDir, "p3-mobile-rail-1to6.png") });

  // Slide right on mobile to see products 7–12
  for (let i = 0; i < 3; i++) {
    await mPage.getByRole("button", { name: "Slide rail right" }).click();
    await mPage.waitForTimeout(550);
  }
  await mPage.waitForTimeout(1000);
  await mPage.screenshot({ path: path.join(outDir, "p3-mobile-rail-7to12.png") });

  // Open Denim Jacket (08) -> check Bag opens on mobile Piece View
  await mPage.getByRole("button", { name: /08 Washed Denim Jacket/i }).click();
  await mPage.waitForTimeout(600);
  await mPage.getByRole("button", { name: "View the piece" }).click();
  await mPage.waitForTimeout(1200);
  await mPage.getByRole("button", { name: /Shopping bag/i }).click();
  await mPage.waitForTimeout(400);
  assert(
    await mPage.getByRole("dialog", { name: "Shopping bag" }).isVisible(),
    "Mobile piece view Bag did not open"
  );

  await browser.close();
  console.log("PHASE3_VERIFIED_OK");
  console.log("ERRORS:", errors.length ? errors : "NONE");
} finally {
  server.kill("SIGTERM");
}
