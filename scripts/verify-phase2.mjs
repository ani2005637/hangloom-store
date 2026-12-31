import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "screenshots");
mkdirSync(outDir, { recursive: true });

const port = 3098;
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
  await page.waitForTimeout(2200);

  // Browse rail -> select 05 (Acid Wash Tee) -> View the piece
  await page.getByRole("button", { name: "05" }).click();
  await page.waitForTimeout(900);
  await page.getByRole("button", { name: "View the piece" }).click();
  await page.waitForTimeout(1600);
  await page.screenshot({ path: path.join(outDir, "p2-desktop-piece.png") });

  // Verify Add to bag requires size first
  await page.getByRole("button", { name: "Add to bag" }).click();
  const alertVisible = await page.getByText("Choose a size first").isVisible();
  assert(alertVisible, "Expected size required alert");
  const bagAfterNoSize = await page.getByRole("button", { name: /Shopping bag/i }).textContent();
  assert(bagAfterNoSize?.includes("(0)"), `Bag should stay (0), got ${bagAfterNoSize}`);

  // Pick size M -> Add to bag -> verify "In the bag" + Bag (1)
  await page.getByRole("radio", { name: "M", exact: true }).click();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.waitForTimeout(450);
  const inBagBtn = page.getByRole("button", { name: "In the bag" });
  assert(await inBagBtn.isVisible(), "Button should read 'In the bag'");
  const bagText1 = await page.getByRole("button", { name: /Shopping bag/i }).textContent();
  assert(bagText1?.includes("(1)"), `Expected Bag (1), got ${bagText1}`);
  await page.screenshot({ path: path.join(outDir, "p2-desktop-in-bag.png") });

  // Click Next piece arrow -> Heavyweight Hoodie swings in -> pick L -> Add to bag
  await page.getByRole("button", { name: "Next piece" }).click();
  await page.waitForTimeout(1500);
  const nextTitle = await page.getByRole("heading", { level: 1 }).textContent();
  assert(nextTitle?.includes("Heavyweight Hoodie"), `Expected Hoodie, got ${nextTitle}`);
  await page.getByRole("radio", { name: "L", exact: true }).click();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(outDir, "p2-desktop-next-piece.png") });

  // Open bag drawer -> verify both items & Free shipping unlocked
  await page.getByRole("button", { name: /Shopping bag/i }).click();
  await page.waitForTimeout(600);
  const dialogText = await page.getByRole("dialog", { name: "Shopping bag" }).textContent();
  assert(dialogText?.includes("Acid Wash Tee"), "Bag missing Acid Wash Tee");
  assert(dialogText?.includes("Heavyweight Hoodie"), "Bag missing Heavyweight Hoodie");
  assert(dialogText?.toLowerCase().includes("free shipping unlocked"), "Expected free shipping unlocked");
  await page.screenshot({ path: path.join(outDir, "p2-desktop-bag.png") });

  // Refresh page -> verify bag persists in localStorage!
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector("canvas", { timeout: 15000 });
  await page.waitForTimeout(800);
  const bagAfterReload = await page.getByRole("button", { name: /Shopping bag/i }).textContent();
  assert(bagAfterReload?.includes("(2)"), `Expected Bag (2) after refresh, got ${bagAfterReload}`);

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
  await mPage.waitForTimeout(2000);
  await mPage.getByRole("button", { name: "04" }).click();
  await mPage.waitForTimeout(800);
  await mPage.getByRole("button", { name: "View the piece" }).click();
  await mPage.waitForTimeout(1600);
  await mPage.screenshot({ path: path.join(outDir, "p2-mobile-piece.png") });

  await mPage.getByRole("radio", { name: "S", exact: true }).click();
  await mPage.getByRole("button", { name: "Add to bag" }).click();
  await mPage.waitForTimeout(450);
  await mPage.getByRole("button", { name: /Shopping bag/i }).click();
  await mPage.waitForTimeout(600);
  await mPage.screenshot({ path: path.join(outDir, "p2-mobile-bag.png") });

  // Test Back to rail on mobile after closing bag
  await mPage.keyboard.press("Escape");
  await mPage.waitForTimeout(300);
  await mPage.getByRole("button", { name: /Back to rail/i }).click();
  await mPage.waitForTimeout(900);

  await browser.close();
  console.log("PHASE2_VERIFIED_OK");
  console.log("ERRORS:", errors.length ? errors : "NONE");
} finally {
  server.kill("SIGTERM");
}
