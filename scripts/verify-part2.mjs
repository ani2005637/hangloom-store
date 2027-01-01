import { chromium } from "playwright";
import path from "node:path";

const URL = "http://127.0.0.1:3005";
const OUT = "d:\\free-3d-store\\screenshots";

async function run() {
  const errors = [];
  const browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });

  try {
    // ================= DESKTOP 1440x900 =================
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(`PAGEERROR: ${e.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`CONSOLE_ERR: ${msg.text()}`);
    });

    await page.goto(URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(3600);

    const desktopDots = await page.locator("[data-rail-dots] button").count();
    console.log("DESKTOP_DOTS:", desktopDots);
    if (desktopDots !== 7) throw new Error(`Expected 7 desktop dots (0..6), got ${desktopDots}`);
    await page.screenshot({ path: path.join(OUT, "part2-desktop-rail-tags.png") });

    // Slide right using arrow
    await page.getByRole("button", { name: "Slide rail right" }).click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT, "part2-desktop-rail-slid.png") });

    await ctx.close();

    // ================= MOBILE 360x800 =================
    const mCtx = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const mPage = await mCtx.newPage();
    mPage.on("pageerror", (e) => errors.push(`M_PAGEERROR: ${e.message}`));
    mPage.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`M_CONSOLE_ERR: ${msg.text()}`);
    });

    await mPage.goto(URL, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(3600);

    const mobileDots = await mPage.locator("[data-rail-dots] button").count();
    console.log("MOBILE_DOTS:", mobileDots);
    if (mobileDots !== 12) throw new Error(`Expected 12 mobile dots (0..11), got ${mobileDots}`);

    const overflow = await mPage.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    console.log("MOBILE_360_OVERFLOW:", overflow);
    if (overflow > 2) throw new Error(`Mobile 360 overflow: ${overflow}px`);

    await mPage.screenshot({ path: path.join(OUT, "part2-mobile360-rail-start.png") });

    // Test mobile right arrow (steps by 1)
    await mPage.getByRole("button", { name: "Slide rail right" }).click();
    await mPage.waitForTimeout(900);
    const activeTitle1 = await mPage.locator("h1").first().innerText();
    console.log("MOBILE_AFTER_ARROW:", activeTitle1);
    if (!activeTitle1.includes("White Button Shirt")) {
      throw new Error(`Expected White Button Shirt after arrow right, got ${activeTitle1}`);
    }

    // Test mobile swipe left (advances to piece 3: Forest Piqué Polo)
    await mPage.mouse.move(280, 420);
    await mPage.mouse.down();
    await mPage.mouse.move(100, 420, { steps: 10 });
    await mPage.mouse.up();
    await mPage.waitForTimeout(900);
    const activeDotSelected = await mPage
      .locator('[data-rail-dots] button[aria-selected="true"]')
      .getAttribute("aria-label");
    console.log("MOBILE_AFTER_SWIPE_DOT:", activeDotSelected);

    await mPage.screenshot({ path: path.join(OUT, "part2-mobile360-rail-mid.png") });

    // Test dot click to jump directly to position 4 (Heavyweight Hoodie)
    await mPage.locator("[data-rail-dots] button").nth(3).click();
    await mPage.waitForTimeout(900);
    const dot4Title = await mPage.locator("h1").first().innerText();
    console.log("MOBILE_AFTER_DOT4:", dot4Title);
    if (!dot4Title.includes("Heavyweight Hoodie")) {
      throw new Error(`Expected Heavyweight Hoodie on dot 4, got ${dot4Title}`);
    }

    // Test light theme on mobile
    await mPage.getByRole("button", { name: "Light mode" }).click();
    await mPage.waitForTimeout(450);
    await mPage.screenshot({ path: path.join(OUT, "part2-mobile360-rail-light.png") });

    await mCtx.close();

    console.log("PART2_VERIFIED_OK", {
      desktopDots,
      mobileDots,
      overflow,
      activeTitle1,
      activeDotSelected,
      dot4Title,
    });
    console.log("ERRORS:", errors.length ? errors.join(" | ") : "NONE");
    if (errors.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("VERIFY_PART2_FAILED:", err);
  process.exit(1);
});
