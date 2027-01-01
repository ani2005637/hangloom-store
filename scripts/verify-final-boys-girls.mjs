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
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(`PAGEERROR: ${e.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`CONSOLE_ERR: ${msg.text()}`);
    });

    await page.goto(URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(3000);

    // Boys 12/12 first 6
    await page.getByRole("button", { name: /^Boys/ }).click();
    await page.waitForTimeout(2800);
    await page.screenshot({ path: path.join(OUT, "final-desktop-boys-1to6.png") });

    // Boys 12/12 last 6
    await page.locator("[data-rail-dots] button").last().click();
    await page.waitForTimeout(2400);
    await page.screenshot({ path: path.join(OUT, "final-desktop-boys-7to12.png") });

    // Girls 2/12 (now unlocked — no longer Coming soon!)
    await page.getByRole("button", { name: /^Girls/ }).click();
    await page.waitForTimeout(2400);
    await page.screenshot({ path: path.join(OUT, "final-desktop-girls-1to6.png") });

    await ctx.close();

    // Mobile 360px Size Advisor (verify portal fix sits cleanly above header!)
    const mCtx = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const mPage = await mCtx.newPage();
    mPage.on("pageerror", (e) => errors.push(`M_PAGEERROR: ${e.message}`));
    mPage.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`M_CONSOLE_ERR: ${msg.text()}`);
    });

    await mPage.goto(URL, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(2800);
    await mPage.getByRole("button", { name: "Formal shirt", exact: true }).click();
    await mPage.waitForTimeout(450);
    await mPage.getByRole("button", { name: "View the piece" }).click();
    await mPage.waitForTimeout(1300);
    await mPage.locator("[data-open-size-advisor]").click();
    await mPage.waitForTimeout(450);
    await mPage.screenshot({ path: path.join(OUT, "final-mobile360-advisor-fixed.png") });
    await mPage.keyboard.press("Escape");
    await mPage.waitForTimeout(300);

    // Mobile 360px Boys rail
    await mPage.getByRole("button", { name: /Back to rail/ }).click();
    await mPage.waitForTimeout(300);
    await mPage.getByRole("button", { name: /^Boys/ }).click();
    await mPage.waitForTimeout(2200);
    await mPage.screenshot({ path: path.join(OUT, "final-mobile360-boys.png") });

    await mCtx.close();

    console.log("FINAL_BG_VERIFIED_OK");
    console.log("ERRORS:", errors.length ? errors.join(" | ") : "NONE");
    if (errors.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("VERIFY_FINAL_FAILED:", err);
  process.exit(1);
});
