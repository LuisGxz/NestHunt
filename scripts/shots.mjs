// Capture screenshots at 3 breakpoints. Usage: node scripts/shots.mjs <path> <name>
// One browser, sequential contexts, scroll-repaint before each full-page shot
// (chromium-headless-shell leaves off-screen content blank otherwise).
import { chromium } from "playwright";
import { mkdirSync, statSync } from "node:fs";

const path = process.argv[2] ?? "/";
const name = process.argv[3] ?? "page";
const base = process.env.SHOT_BASE ?? "http://localhost:3000";
const outDir = "docs/screenshots";
mkdirSync(outDir, { recursive: true });

const breakpoints = [
  [390, 844, "mobile"],
  [768, 1024, "tablet"],
  [1280, 900, "desktop"],
];

// NOTE: do NOT attach page.on("console"/"pageerror") here — on this machine's
// chromium-headless-shell those listeners make full-page screenshots render
// blank. Console-error checking lives in the Playwright E2E suite instead.
const browser = await chromium.launch();
for (const [w, h, label] of breakpoints) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    locale: "en-US",
  });
  const page = await ctx.newPage();
  await page
    .goto(`${base}${path}`, { waitUntil: "domcontentloaded" })
    .catch(() => {});
  await page.waitForTimeout(2500);
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);
  const file = `${outDir}/${name}-${label}.png`;
  await page.screenshot({ path: file, fullPage: true });
  console.log(`${label}: ${statSync(file).size}B`);
  await ctx.close();
}
await browser.close();
