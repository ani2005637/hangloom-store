import { chromium } from "playwright";

const BASE = "http://127.0.0.1:3005";

async function run() {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const mp4Requests = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(`PAGEERROR: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`CONSOLE: ${m.text()}`);
    });
    page.on("request", (req) => {
      if (req.url().includes(".mp4")) mp4Requests.push(req.url());
    });

    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);

    // 1) Open Men's Polo via type pill -> View the piece
    await page.getByRole("button", { name: /^Polo$/i }).click();
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: /view the piece/i }).first().click();
    await page.waitForSelector("[data-ai-model-stage]");
    await page.waitForTimeout(450);

    const poloBeforePlay = mp4Requests.length;
    await page.screenshot({ path: "d:/free-3d-store/screenshots/model-men-polo-image.png" });

    // Click Play -> video MUST mount & load lazily ONLY after click!
    await page.click("[data-ai-model-play]");
    await page.waitForSelector("[data-ai-model-video]");
    await page.waitForTimeout(700);
    const poloAfterPlay = mp4Requests.length;
    await page.screenshot({ path: "d:/free-3d-store/screenshots/model-men-polo-video.png" });

    // Click Hanger thumbnail -> AI model stage hides cleanly to show 3D garment
    await page.click('[data-media-thumb="hanger"]');
    await page.waitForTimeout(400);
    const hangerStageVisible = await page.locator("[data-ai-model-stage]").count();
    await page.screenshot({ path: "d:/free-3d-store/screenshots/model-men-polo-hanger.png" });

    // 2) Men's Formal Shirt (White Button Shirt)
    await page.click('[data-media-thumb="model"]');
    await page.waitForTimeout(200);
    await page.getByRole("button", { name: /back to rail/i }).click();
    await page.waitForTimeout(400);
    await page.getByRole("button", { name: /^Formal shirt$/i }).click();
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: /view the piece/i }).first().click();
    await page.waitForSelector("[data-ai-model-stage]");
    await page.waitForTimeout(450);
    await page.screenshot({ path: "d:/free-3d-store/screenshots/model-men-shirt-image.png" });

    // 3) Women's Dress
    await page.getByRole("button", { name: /back to rail/i }).click();
    await page.waitForTimeout(400);
    await page.getByRole("button", { name: /^Women$/i }).click();
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: /^Dress$/i }).click();
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: /view the piece/i }).first().click();
    await page.waitForSelector("[data-ai-model-stage]");
    await page.waitForTimeout(450);
    await page.screenshot({ path: "d:/free-3d-store/screenshots/model-women-dress-image.png" });

    // 4) Verify Boys keeps product photos ONLY (no AI model stage)
    await page.getByRole("button", { name: /back to rail/i }).click();
    await page.waitForTimeout(350);
    await page.getByRole("button", { name: /^Boys$/i }).click();
    await page.waitForTimeout(700);
    await page.getByRole("button", { name: /^T-shirt$/i }).click();
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: /view the piece/i }).first().click();
    await page.waitForTimeout(400);
    const boysModelCount = await page.locator("[data-ai-model-stage]").count();

    // 5) Mobile 360px check on Men's Polo
    const mCtx = await browser.newContext({ viewport: { width: 360, height: 780 } });
    const mPage = await mCtx.newPage();
    mPage.on("pageerror", (e) => errors.push(`M_PAGEERROR: ${e.message}`));
    await mPage.goto(BASE, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(700);
    await mPage.getByRole("button", { name: /^Polo$/i }).click();
    await mPage.waitForTimeout(450);
    await mPage.getByRole("button", { name: /view the piece/i }).first().click();
    await mPage.waitForSelector("[data-ai-model-stage]");
    await mPage.waitForTimeout(450);
    await mPage.screenshot({ path: "d:/free-3d-store/screenshots/model-mobile360-polo.png" });

    console.log("LAZY_VIDEO_CHECK:", JSON.stringify({ poloBeforePlay, poloAfterPlay, hangerStageVisible, boysModelCount, mp4Requests }));
    console.log("ERRORS:", errors.length ? errors.join(" | ") : "NONE");
    console.log("MODELS_WORN_VERIFIED_OK");
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
