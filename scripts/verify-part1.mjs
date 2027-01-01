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

    // 1. Default theme must be dark
    const defaultTheme = await page.evaluate(() =>
      document.documentElement.getAttribute("data-theme")
    );
    if (defaultTheme !== "dark") throw new Error(`Expected default dark theme, got ${defaultTheme}`);

    await page.screenshot({ path: path.join(OUT, "part1-desktop-rail-dark.png") });

    // 2. Scroll to product grid
    await page.locator("#product-grid").scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const menCards = await page.locator("#product-grid ul > li").count();
    if (menCards !== 12) throw new Error(`Expected 12 Men cards, got ${menCards}`);
    await page.screenshot({ path: path.join(OUT, "part1-desktop-grid-dark.png") });

    // 3. Test Sale tab + Reset
    await page.getByRole("button", { name: "Sale", exact: true }).click();
    await page.waitForTimeout(350);
    const saleCount = await page.locator("#product-grid ul > li").count();
    if (saleCount < 1 || saleCount >= 12) {
      throw new Error(`Expected filtered Sale count (1..11), got ${saleCount}`);
    }
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await page.waitForTimeout(250);
    const resetCount = await page.locator("#product-grid ul > li").count();
    if (resetCount !== 12) throw new Error(`Expected 12 cards after Reset, got ${resetCount}`);

    // 4. Test Price & Type filters + Reset
    await page.getByLabel("Price").selectOption("under-2000");
    await page.waitForTimeout(200);
    const under2k = await page.locator("#product-grid ul > li").count();
    if (under2k < 1 || under2k >= 12) throw new Error(`Price filter unexpected: ${under2k}`);
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await page.waitForTimeout(200);

    // 5. Test Wishlist heart & drawer
    const heartBtn = page.locator("#product-grid ul > li").first().locator('button[aria-pressed]').first();
    await heartBtn.click();
    await page.waitForTimeout(200);
    const wishText = await page.locator("[data-wishlist-button]").innerText();
    if (!wishText.includes("1")) throw new Error(`Expected wishlist count 1, got ${wishText}`);
    await page.locator("[data-wishlist-button]").click();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(OUT, "part1-desktop-wishlist.png") });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);

    // 6. Test Corner Add-to-Bag asks for size first
    await page.locator('[data-grid-add="men-t-shirt"]').click();
    await page.waitForTimeout(250);
    // Try clicking Add without size
    await page.locator("#product-grid").getByRole("button", { name: "Add", exact: true }).click();
    await page.waitForTimeout(150);
    const errVisible = await page.locator("#product-grid").getByText("Please choose a size first").isVisible();
    if (!errVisible) throw new Error("Expected size-required alert on corner add-to-bag");
    // Pick M and add
    await page.locator("#product-grid").getByRole("button", { name: "M", exact: true }).click();
    await page.locator("#product-grid").getByRole("button", { name: "Add", exact: true }).click();
    await page.waitForTimeout(450);
    const bagText = await page.locator("[data-bag-button]").innerText();
    if (!bagText.includes("(1)")) throw new Error(`Expected Bag (1), got ${bagText}`);
    await page.screenshot({ path: path.join(OUT, "part1-desktop-bag.png") });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);

    // 7. Test Hindi toggle
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    await page.getByRole("button", { name: "Switch to Hindi" }).click();
    await page.waitForTimeout(300);
    const hindiVisible = await page.getByRole("button", { name: "सेल" }).isVisible();
    if (!hindiVisible) throw new Error("Hindi nav translation not visible");
    await page.screenshot({ path: path.join(OUT, "part1-desktop-hindi.png") });
    await page.getByRole("button", { name: "Switch to English" }).click();
    await page.waitForTimeout(250);

    // 8. Test Light mode toggle
    await page.getByRole("button", { name: "Light mode" }).click();
    await page.waitForTimeout(400);
    const lightTheme = await page.evaluate(() =>
      document.documentElement.getAttribute("data-theme")
    );
    if (lightTheme !== "light") throw new Error(`Expected light theme, got ${lightTheme}`);
    await page.screenshot({ path: path.join(OUT, "part1-desktop-rail-light.png") });
    await page.locator("#product-grid").scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, "part1-desktop-grid-light.png") });
    await page.getByRole("button", { name: "Dark mode" }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    // 9. Test Piece View opens & Try on visible on Men
    await page.locator("#product-grid").getByRole("button", { name: /Black Graphic Tee/ }).first().click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, "part1-desktop-piece.png") });
    await page.getByRole("button", { name: /Back to rail/ }).click();
    await page.waitForTimeout(450);

    // 10. Verify Boys has NO Try on buttons, Men/Women DO
    const menTryOnCount = await page.locator("#product-grid").getByRole("button", { name: /Try on/ }).count();
    if (menTryOnCount !== 12) throw new Error(`Expected 12 Try on buttons in Men, got ${menTryOnCount}`);
    await page.getByRole("button", { name: /^Boys/ }).click();
    await page.waitForTimeout(450);
    const boysTryOnCount = await page.locator("#product-grid").getByRole("button", { name: /Try on/ }).count();
    if (boysTryOnCount !== 0) throw new Error(`Expected 0 Try on buttons in Boys, got ${boysTryOnCount}`);

    // 11. Verify Girls shows minimal Coming soon on rail
    await page.getByRole("button", { name: /^Girls/ }).click();
    await page.waitForTimeout(450);
    const girlsSoon = await page.getByText("Coming soon").first().isVisible();
    if (!girlsSoon) throw new Error("Girls Coming soon screen missing");
    await page.getByRole("button", { name: /^Women/ }).click();
    await page.waitForTimeout(900);
    const womenTryOnCount = await page.locator("#product-grid").getByRole("button", { name: /Try on/ }).count();
    if (womenTryOnCount !== 12) throw new Error(`Expected 12 Try on buttons in Women, got ${womenTryOnCount}`);

    await ctx.close();

    // ================= MOBILE 360x800 =================
    const mCtx = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const mPage = await mCtx.newPage();
    mPage.on("pageerror", (e) => errors.push(`M_PAGEERROR: ${e.message}`));
    mPage.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`M_CONSOLE_ERR: ${msg.text()}`);
    });

    await mPage.goto(URL, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(1600);

    const overflowRail = await mPage.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    console.log("MOBILE_360_OVERFLOW_RAIL:", overflowRail);
    if (overflowRail > 2) throw new Error(`Mobile 360 rail horizontal overflow: ${overflowRail}px`);

    await mPage.screenshot({ path: path.join(OUT, "part1-mobile360-rail-dark.png") });

    // Light mode mobile
    await mPage.getByRole("button", { name: "Light mode" }).click();
    await mPage.waitForTimeout(350);
    await mPage.screenshot({ path: path.join(OUT, "part1-mobile360-rail-light.png") });
    await mPage.getByRole("button", { name: "Dark mode" }).click();
    await mPage.waitForTimeout(250);

    // Scroll to grid on 360px
    await mPage.locator("#product-grid").scrollIntoViewIfNeeded();
    await mPage.waitForTimeout(500);
    const overflowGrid = await mPage.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    console.log("MOBILE_360_OVERFLOW_GRID:", overflowGrid);
    if (overflowGrid > 2) throw new Error(`Mobile 360 grid horizontal overflow: ${overflowGrid}px`);

    await mPage.screenshot({ path: path.join(OUT, "part1-mobile360-grid-dark.png") });

    // Corner add-to-bag size picker on 360px
    await mPage.locator('[data-grid-add="men-t-shirt"]').click();
    await mPage.waitForTimeout(300);
    await mPage.screenshot({ path: path.join(OUT, "part1-mobile360-picker.png") });

    await mCtx.close();

    console.log("PART1_VERIFIED_OK", {
      defaultTheme,
      menCards,
      saleCount,
      under2k,
      menTryOnCount,
      womenTryOnCount,
      boysTryOnCount,
      overflowRail,
      overflowGrid,
    });
    console.log("ERRORS:", errors.length ? errors.join(" | ") : "NONE");
    if (errors.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("VERIFY_PART1_FAILED:", err);
  process.exit(1);
});
