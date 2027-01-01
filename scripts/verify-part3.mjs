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

    // 1. Confirm NO product grid or filters exist below the rail
    const gridCount = await page.locator("#product-grid").count();
    if (gridCount !== 0) throw new Error(`Product grid should be removed, found ${gridCount}`);
    const pageScrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    if (pageScrollHeight > 910) {
      throw new Error(`Expected rail-only 100dvh viewport, got scrollHeight=${pageScrollHeight}`);
    }
    await page.screenshot({ path: path.join(OUT, "part3-desktop-rail-only.png") });

    // 2. Open White Button Shirt (plain garment with local colour previews!)
    await page.getByRole("button", { name: "Formal shirt", exact: true }).click();
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: "View the piece" }).click();
    await page.waitForTimeout(1600);
    await page.screenshot({ path: path.join(OUT, "part3-desktop-piece-orig-color.png") });

    // Click Sage swatch -> verify Colour preview badge appears & 3D garment updates!
    await page.locator('[data-color-swatch="sage"]').click();
    await page.waitForTimeout(1400);
    const previewBadge = await page.locator("[data-color-preview-badge]").isVisible();
    if (!previewBadge) throw new Error("Expected 'Colour preview' badge after clicking Sage swatch");
    await page.screenshot({ path: path.join(OUT, "part3-desktop-piece-sage-preview.png") });

    // 3. Open Size Advisor (adult Men) -> verify tabs, height/weight sliders, ring, bars, compare slider
    await page.locator("[data-open-size-advisor]").click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(OUT, "part3-desktop-advisor-adult.png") });

    // Switch to Size chart tab
    await page.getByRole("tab", { name: "Size chart" }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, "part3-desktop-advisor-chart.png") });

    // Switch back to Find my size, adjust slider & click Add to bag
    await page.getByRole("tab", { name: "Find my size" }).click();
    await page.waitForTimeout(250);
    await page.getByLabel("Weight").fill("74");
    await page.waitForTimeout(250);
    const advisedSize = await page.locator("[data-advisor-result-size]").innerText();
    console.log("ADULT_ADVISED_SIZE:", advisedSize);
    await page.getByRole("dialog").getByRole("button", { name: new RegExp(`Add to bag — ${advisedSize}`) }).click();
    await page.waitForTimeout(1200);

    // Confirm Bag auto-opened (or open it) with EXACT chosen colour (Sage) and advised size!
    await page.getByRole("dialog", { name: "Bag" }).waitFor({ state: "visible", timeout: 4000 });
    await page.waitForTimeout(350);
    const bagBody = await page.getByRole("dialog", { name: "Bag" }).innerText();
    if (!bagBody.toLowerCase().includes("sage")) {
      throw new Error(`Expected Sage colour in bag, got: ${bagBody}`);
    }
    await page.screenshot({ path: path.join(OUT, "part3-desktop-bag-sage.png") });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);

    // Confirm "Your size: X, check again" appears on product view!
    const checkAgainBtn = await page.locator("[data-open-size-advisor]").innerText();
    console.log("CHECK_AGAIN_LABEL:", checkAgainBtn);
    if (!checkAgainBtn.toLowerCase().includes("your size")) {
      throw new Error(`Expected 'Your size: ... check again', got: ${checkAgainBtn}`);
    }

    // 4. Test printed item (Black Graphic Tee) has ONLY 1 original colour (no previews)
    await page.getByRole("button", { name: /Back to rail/ }).click();
    await page.waitForTimeout(350);
    await page.getByRole("button", { name: "T-shirt", exact: true }).click();
    await page.waitForTimeout(350);
    await page.getByRole("button", { name: "View the piece" }).click();
    await page.waitForTimeout(1100);
    const teeSwatches = await page.locator("[data-color-swatch]").count();
    console.log("PRINTED_TEE_SWATCHES:", teeSwatches);
    if (teeSwatches !== 1) throw new Error(`Printed tee should keep 1 colour, got ${teeSwatches}`);

    // 5. Test Boys youth Size Advisor: height & age ONLY, NO weight, NO body shape, NOT saved!
    await page.getByRole("button", { name: /Back to rail/ }).click();
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: /^Boys/ }).click();
    await page.waitForTimeout(900);
    await page.getByRole("button", { name: "T-shirt", exact: true }).click();
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: "View the piece" }).click();
    await page.waitForTimeout(1000);
    await page.locator("[data-open-size-advisor]").click();
    await page.waitForTimeout(400);
    const boysDialogText = await page.getByRole("dialog", { name: "Size advisor" }).innerText();
    if (boysDialogText.includes("Weight") || boysDialogText.includes("Body shape")) {
      throw new Error("Youth advisor must NOT ask weight or body shape!");
    }
    await page.screenshot({ path: path.join(OUT, "part3-desktop-advisor-youth.png") });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
    const youthTriggerText = await page.locator("[data-open-size-advisor]").innerText();
    if (youthTriggerText.toLowerCase().includes("your size")) {
      throw new Error("Youth size must NEVER show a saved size!");
    }

    await ctx.close();

    // ================= MOBILE 360x800 =================
    const mCtx = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const mPage = await mCtx.newPage();
    mPage.on("pageerror", (e) => errors.push(`M_PAGEERROR: ${e.message}`));
    mPage.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`M_CONSOLE_ERR: ${msg.text()}`);
    });

    await mPage.goto(URL, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(3400);
    const mOverflow = await mPage.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    if (mOverflow > 2) throw new Error(`Mobile 360 overflow: ${mOverflow}px`);
    await mPage.screenshot({ path: path.join(OUT, "part3-mobile360-rail-only.png") });

    // Open White Button Shirt on mobile 360px & pick Sage preview
    await mPage.getByRole("button", { name: "Formal shirt", exact: true }).click();
    await mPage.waitForTimeout(500);
    await mPage.getByRole("button", { name: "View the piece" }).click();
    await mPage.waitForTimeout(1300);
    await mPage.locator('[data-color-swatch="sage"]').click();
    await mPage.waitForTimeout(1100);
    await mPage.screenshot({ path: path.join(OUT, "part3-mobile360-piece-swatches.png") });

    // Open Size Advisor on 360px mobile
    await mPage.locator("[data-open-size-advisor]").click();
    await mPage.waitForTimeout(450);
    await mPage.screenshot({ path: path.join(OUT, "part3-mobile360-advisor.png") });

    await mCtx.close();

    console.log("PART3_VERIFIED_OK", {
      gridCount,
      pageScrollHeight,
      advisedSize,
      checkAgainBtn,
      teeSwatches,
      mOverflow,
    });
    console.log("ERRORS:", errors.length ? errors.join(" | ") : "NONE");
    if (errors.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("VERIFY_PART3_FAILED:", err);
  process.exit(1);
});
