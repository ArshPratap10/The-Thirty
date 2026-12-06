import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.VERIFY_URL || "http://127.0.0.1:3017";
const ARTIFACT_DIR =
  process.env.ARTIFACT_DIR ||
  "C:\\Users\\91969\\.gemini\\antigravity\\brain\\28284b5d-3081-41f1-868a-f8eb7fe4b2af\\verification";

fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function measureScrollAndUnfoldFps(page, throttleRate = 4) {
  const client = await page.context().newCDPSession(page);
  if (throttleRate > 1) {
    await client.send("Emulation.setCPUThrottlingRate", { rate: throttleRate });
  }

  // Click first question to trigger unfold while measuring frames, then scroll smoothly
  const result = await page.evaluate(async () => {
    return await new Promise((resolve) => {
      const timestamps = [];
      let frames = 0;
      const start = performance.now();
      const durationMs = 2200;
      let toggled = false;

      function step(now) {
        timestamps.push(now);
        frames += 1;

        if (!toggled && frames === 6) {
          const btn = document.querySelector("article [role='button']");
          if (btn) btn.click();
          toggled = true;
        }

        const elapsed = now - start;
        window.scrollTo(0, Math.min(900, (elapsed / durationMs) * 900));

        if (elapsed < durationMs) {
          requestAnimationFrame(step);
        } else {
          const deltas = [];
          for (let i = 1; i < timestamps.length; i++) {
            deltas.push(timestamps[i] - timestamps[i - 1]);
          }
          const avgDelta =
            deltas.reduce((a, b) => a + b, 0) / Math.max(1, deltas.length);
          const fps = avgDelta > 0 ? 1000 / avgDelta : 0;
          resolve({
            frames,
            avgDeltaMs: Number(avgDelta.toFixed(2)),
            fps: Number(fps.toFixed(1)),
          });
        }
      }

      requestAnimationFrame(step);
    });
  });

  if (throttleRate > 1) {
    await client.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  }
  return result;
}

async function runViewportAudit(browser, name, viewport) {
  const videoDir = path.join(ARTIFACT_DIR, `video-${name}`);
  fs.mkdirSync(videoDir, { recursive: true });

  const context = await browser.newContext({
    viewport,
    recordVideo: {
      dir: videoDir,
      size: viewport,
    },
  });

  const page = await context.newPage();

  // 1. Home page first-viewport screenshot
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  const typeMetrics = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const bodyStyle = window.getComputedStyle(document.body);
    const h1Style = h1 ? window.getComputedStyle(h1) : null;
    const h1Px = h1Style ? parseFloat(h1Style.fontSize) : 0;
    const bodyPx = parseFloat(bodyStyle.fontSize);
    return {
      h1Font: h1Style?.fontFamily,
      h1Px,
      bodyPx,
      scaleRatio: bodyPx > 0 ? Number((h1Px / bodyPx).toFixed(2)) : 0,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    };
  });

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, `home-${name}.png`),
    fullPage: false,
  });

  const homeAxe = await new AxeBuilder({ page }).analyze();
  const homeCritical = homeAxe.violations.filter((v) => v.impact === "critical");

  // Smoothly scroll home for ~5s then jump to Vector Algebra for remaining ~5s (10s total recording)
  for (let y = 0; y <= 900; y += 150) {
    await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "smooth" }), y);
    await page.waitForTimeout(700);
  }

  // 2. Navigate to Vector Algebra chapter sheet
  await page.goto(`${BASE_URL}/mathematics/vector-algebra`, {
    waitUntil: "networkidle",
  });
  await page.evaluate(() => document.fonts.ready);

  // Zero-spoiler check: no solution drawer open initially
  const openBeforeClick = await page.locator('.unfold-grid[data-open="true"]').count();

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, `vectors-sealed-${name}.png`),
    fullPage: false,
  });

  // Click Q1 to reveal solution directly below it
  const firstPlate = page.locator("article [role='button']").first();
  await firstPlate.click();
  await page.waitForTimeout(450);

  const openAfterClick = await page.locator('.unfold-grid[data-open="true"]').count();

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, `vectors-unfolded-${name}.png`),
    fullPage: false,
  });

  if (name === "desktop-1440x900") {
    await page.evaluate(() => window.scrollTo(0, 480));
    await page.waitForTimeout(250);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, `vectors-solution-drawer-desktop.png`),
      fullPage: false,
    });
    const q30 = page.locator("#q-vec-2020-sep06-s1-max");
    if ((await q30.count()) > 0) {
      await q30.scrollIntoViewIfNeeded();
      await q30.locator("[role='button']").click();
      await page.waitForTimeout(350);
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, `vectors-q30-plot-desktop.png`),
        fullPage: false,
      });
    }
    await page.evaluate(() => window.scrollTo(0, 0));
  }

  // Scroll through vector questions (completing 10s+ scroll recording)
  for (let y = 200; y <= 1800; y += 320) {
    await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "smooth" }), y);
    await page.waitForTimeout(800);
  }

  const vectorsAxe = await new AxeBuilder({ page }).analyze();
  const vectorsCritical = vectorsAxe.violations.filter(
    (v) => v.impact === "critical"
  );

  // Keyboard-only check: press j, Enter to unfold, Esc to collapse
  await page.goto(`${BASE_URL}/mathematics/vector-algebra`, {
    waitUntil: "networkidle",
  });
  await page.locator("body").click({ position: { x: 4, y: 4 } });
  await page.keyboard.press("j");
  await page.waitForTimeout(150);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(320);
  const keyboardOpened = await page.locator('.unfold-grid[data-open="true"]').count();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(220);
  const keyboardEscaped = await page.locator('.unfold-grid[data-open="true"]').count();

  const video = page.video();
  await context.close();
  const videoPath = video ? await video.path() : null;
  if (videoPath) {
    const destVideo = path.join(ARTIFACT_DIR, `scroll-10s-${name}.webm`);
    fs.copyFileSync(videoPath, destVideo);
  }

  // Dedicated throttled FPS pass without concurrent Playwright video encoder overhead
  const fpsContext = await browser.newContext({ viewport });
  const fpsPage = await fpsContext.newPage();
  await fpsPage.goto(`${BASE_URL}/mathematics/vector-algebra`, {
    waitUntil: "networkidle",
  });
  const fpsReport = await measureScrollAndUnfoldFps(fpsPage, 4);
  await fpsContext.close();

  return {
    name,
    viewport,
    typeMetrics,
    overflowPx: typeMetrics.scrollWidth - typeMetrics.innerWidth,
    openBeforeClick,
    openAfterClick,
    keyboardOpened,
    keyboardEscaped,
    fpsReport,
    homeCriticalViolations: homeCritical.map((v) => v.id),
    vectorsCriticalViolations: vectorsCritical.map((v) => v.id),
  };
}

async function runReducedMotionCheck(browser) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(`${BASE_URL}/mathematics/vector-algebra`, {
    waitUntil: "networkidle",
  });

  const transitionDuration = await page.evaluate(() => {
    const el = document.querySelector(".unfold-grid");
    return el ? window.getComputedStyle(el).transitionDuration : null;
  });

  await page.locator("article [role='button']").first().click();
  await page.waitForTimeout(60);
  const openedCount = await page.locator('.unfold-grid[data-open="true"]').count();
  await context.close();

  return { transitionDuration, openedCount };
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox"],
  });

  try {
    const desktop = await runViewportAudit(browser, "desktop-1440x900", {
      width: 1440,
      height: 900,
    });
    const mobile = await runViewportAudit(browser, "mobile-390x844", {
      width: 390,
      height: 844,
    });
    const reducedMotion = await runReducedMotionCheck(browser);

    const report = { desktop, mobile, reducedMotion };
    fs.writeFileSync(
      path.join(ARTIFACT_DIR, "verification-report.json"),
      JSON.stringify(report, null, 2)
    );
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
