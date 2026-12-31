import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "screenshots");
mkdirSync(outDir, { recursive: true });

const port = 3096;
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
  await page.waitForTimeout(2400);

  // Verify old filters are gone
  const hasOldAll = await page.getByRole("button", { name: /^All \(/i }).count();
  assert(hasOldAll === 0, "Old All filter should be removed");

  // 1) Men rail (items 1–6 incl. new Forest Piqué Polo)
  await page.screenshot({ path: path.join(outDir, "sec-men-1to6.png") });

  // 2) Click Kurta type button -> slides to Photo coming soon placeholder
  await page.getByRole("button", { name: /Kurta/i }).click();
  await page.waitForTimeout(1300);
  await page.screenshot({ path: path.join(outDir, "sec-men-slid-kurta.png") });
  await page.getByRole("button", { name: "View the piece" }).click();
  await page.waitForTimeout(1300);
  const disabledAdd = page.getByRole("button", { name: "Photo coming soon" });
  assert(await disabledAdd.isDisabled(), "Placeholder Kurta MUST NOT be addable to bag");
  await page.screenshot({ path: path.join(outDir, "sec-men-kurta-placeholder.png") });

  // 3) Back to rail -> Polo -> pick L -> Add to bag (fly animation) -> verify MEN · SIZE L in bag!
  await page.getByRole("button", { name: /Back to rail/i }).click();
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: /^Polo$/i }).click();
  await page.waitForTimeout(1100);
  await page.getByRole("button", { name: "View the piece" }).click();
  await page.waitForTimeout(1300);
  await page.getByRole("radio", { name: "L", exact: true }).click();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.waitForTimeout(1400);
  const bagText = await page.getByRole("dialog", { name: "Shopping bag" }).textContent();
  assert(bagText?.includes("MEN") && bagText?.includes("Size L"), `Bag should show MEN & Size L, got: ${bagText}`);
  await page.screenshot({ path: path.join(outDir, "sec-bag-section-size.png") });
  await page.getByRole("button", { name: "Close bag" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /Back to rail/i }).click();
  await page.waitForTimeout(500);

  // 4) Switch to Women section -> 2 real cutouts + Photo coming soon cards
  await page.getByRole("button", { name: /^Women$/i }).click();
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(outDir, "sec-women-rail.png") });

  // 5) Boys Coming soon (with children's age sizes)
  await page.getByRole("button", { name: /Boys/i }).click();
  await page.waitForTimeout(500);
  const boysText = await page.locator("main").textContent();
  assert(boysText?.includes("2-3Y") && boysText?.includes("12-13Y"), "Boys should show age sizing");
  await page.screenshot({ path: path.join(outDir, "sec-boys-coming-soon.png") });

  // 6) Girls Coming soon
  await page.getByRole("button", { name: /Girls/i }).click();
  await page.waitForTimeout(400);
  const girlsText = await page.locator("main").textContent();
  assert(girlsText?.includes("Lehenga") && girlsText?.includes("2-3Y"), "Girls should list Lehenga & age sizing");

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
  await mPage.waitForTimeout(2200);
  await mPage.screenshot({ path: path.join(outDir, "sec-mobile-men.png") });

  await mPage.getByRole("button", { name: /^Women$/i }).click();
  await mPage.waitForTimeout(1800);
  await mPage.screenshot({ path: path.join(outDir, "sec-mobile-women.png") });

  await browser.close();
  console.log("SECTIONS_VERIFIED_OK");
  console.log("ERRORS:", errors.length ? errors : "NONE");
} finally {
  server.kill("SIGTERM");
}
