import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "screenshots");
mkdirSync(outDir, { recursive: true });

const port = 3094;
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

  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });

  // Seed an OLD dirty saved bag matching the user's bug report:
  // 2 stale/invalid items + 1 valid item -> previously showed BAG (3) with only 1 listed!
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("__seeded_dirty_bag")) {
      sessionStorage.setItem("__seeded_dirty_bag", "1");
      localStorage.setItem(
        "free-3d-store-bag",
        JSON.stringify({
          state: {
            bag: [
              { productId: "old-removed-hoodie", section: "men", colorId: "obsidian", size: "M", quantity: 1 },
              { productId: "graphic-tee", colorId: "lime-wash", size: "M", quantity: 1 },
              { productId: "men-polo", section: "women", colorId: "forest", size: "L", quantity: 1 },
              { productId: "men-polo", section: "men", colorId: "forest", size: "2-3Y", quantity: 1 },
              { productId: "men-polo", section: "men", colorId: "forest", size: "L", quantity: 1 },
            ],
          },
          version: 0,
        })
      );
    }
  });

  // 1) Load page -> stale items MUST be purged from state AND localStorage immediately
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForSelector("canvas", { timeout: 15000 });
  await page.waitForTimeout(1000);

  const rawAfterLoad = await page.evaluate(() => localStorage.getItem("free-3d-store-bag"));
  const parsedAfterLoad = JSON.parse(rawAfterLoad || "{}");
  assert(
    parsedAfterLoad?.state?.bag?.length === 1 &&
      parsedAfterLoad.state.bag[0].productId === "men-polo" &&
      parsedAfterLoad.state.bag[0].size === "L",
    `Expected localStorage purged to 1 valid men-polo, got: ${rawAfterLoad}`
  );

  const header1 = await page.getByRole("button", { name: /Shopping bag/i }).textContent();
  assert(header1?.trim() === "Bag (1)", `Expected header Bag (1), got ${header1}`);

  await page.getByRole("button", { name: /Shopping bag/i }).click();
  await page.waitForTimeout(500);
  const drawer1 = await page.getByRole("dialog", { name: "Shopping bag" }).textContent();
  assert(drawer1?.includes("Bag (1)") && drawer1?.includes("Forest Piqué Polo"), "Drawer 1 mismatch");
  assert(drawer1?.includes("₹2,290"), `Expected ₹2,290 subtotal, got ${drawer1}`);
  await page.screenshot({ path: path.join(outDir, "bagfix-1-cleaned.png") });

  // 2) Add a second real item (Black Graphic Tee, size M) via UI
  await page.getByRole("button", { name: "Close bag" }).click();
  await page.waitForTimeout(350);
  await page.getByRole("button", { name: /^T-shirt$/i }).click();
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: "View the piece" }).click();
  await page.waitForTimeout(1100);
  await page.getByRole("radio", { name: "M", exact: true }).click();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.waitForTimeout(1400);

  // 3) Increase quantity of Black Graphic Tee from 1 -> 2
  await page.getByRole("button", { name: "Increase quantity of Black Graphic Tee" }).click();
  await page.waitForTimeout(350);
  const header2 = await page.getByRole("button", { name: /Shopping bag/i }).textContent();
  assert(header2?.trim() === "Bag (3)", `Expected Bag (3) after add + qty+, got ${header2}`);
  const drawer2 = await page.getByRole("dialog", { name: "Shopping bag" }).textContent();
  assert(drawer2?.includes("₹6,270") && drawer2?.toLowerCase().includes("free shipping unlocked"), "Subtotal/shipping mismatch");
  await page.screenshot({ path: path.join(outDir, "bagfix-2-qty-added.png") });

  // 4) Refresh -> verify Bag (3) persists cleanly
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector("canvas", { timeout: 15000 });
  await page.waitForTimeout(900);
  const headerReload1 = await page.getByRole("button", { name: /Shopping bag/i }).textContent();
  assert(headerReload1?.trim() === "Bag (3)", `Expected Bag (3) after refresh, got ${headerReload1}`);

  // 5) Remove Forest Piqué Polo -> count drops to Bag (2) immediately & stays after refresh
  await page.getByRole("button", { name: /Shopping bag/i }).click();
  await page.waitForTimeout(450);
  const poloRemoveBtn = page.locator("li", { hasText: "Forest Piqué Polo" }).getByRole("button", { name: "Remove" });
  await poloRemoveBtn.click();
  await page.waitForTimeout(350);

  const headerAfterRem1 = await page.getByRole("button", { name: /Shopping bag/i }).textContent();
  assert(headerAfterRem1?.trim() === "Bag (2)", `Expected Bag (2) after removing polo, got ${headerAfterRem1}`);
  const drawerAfterRem1 = await page.getByRole("dialog", { name: "Shopping bag" }).textContent();
  assert(!drawerAfterRem1?.includes("Forest Piqué Polo"), "Polo should be gone");
  assert(drawerAfterRem1?.includes("₹3,980"), "Expected ₹3,980 subtotal");
  await page.screenshot({ path: path.join(outDir, "bagfix-3-after-remove.png") });

  // 6) Remove last item (Black Graphic Tee) -> "Your bag is empty" & Bag (0) & stays after refresh
  const teeRemoveBtn = page.locator("li", { hasText: "Black Graphic Tee" }).getByRole("button", { name: "Remove" });
  await teeRemoveBtn.click();
  await page.waitForTimeout(350);

  const headerEmpty = await page.getByRole("button", { name: /Shopping bag/i }).textContent();
  assert(headerEmpty?.trim() === "Bag (0)", `Expected Bag (0), got ${headerEmpty}`);
  const drawerEmpty = await page.getByRole("dialog", { name: "Shopping bag" }).textContent();
  assert(drawerEmpty?.includes("Your bag is empty"), "Expected empty bag message");

  const rawEmpty = await page.evaluate(() => localStorage.getItem("free-3d-store-bag"));
  assert(JSON.parse(rawEmpty || "{}")?.state?.bag?.length === 0, `Expected empty localStorage bag, got ${rawEmpty}`);
  await page.screenshot({ path: path.join(outDir, "bagfix-4-empty.png") });

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector("canvas", { timeout: 15000 });
  await page.waitForTimeout(800);
  const headerEmptyReload = await page.getByRole("button", { name: /Shopping bag/i }).textContent();
  assert(headerEmptyReload?.trim() === "Bag (0)", `Expected Bag (0) after final refresh, got ${headerEmptyReload}`);

  await browser.close();
  console.log("BAGFIX_VERIFIED_OK");
  console.log("ERRORS:", errors.length ? errors : "NONE");
} finally {
  server.kill("SIGTERM");
}
