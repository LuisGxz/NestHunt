// Capture ONE full-page screenshot. Usage:
//   node scripts/shots.mjs <path> <name> <w> <h> <label>
//
// Reliable recipe for chromium-headless-shell on this machine:
//  - wait ~5s so Leaflet map tiles finish loading (short waits → blank/partial);
//  - fullPage capture with a FRESH browser + single context per process;
//  - retry until the PNG clears a size floor (blank ≈ a few KB, real ≈ 100KB+);
//  - DO NOT attach page.on("console"/"pageerror") — those blank the capture
//    here. Console-error checks live in the Playwright E2E suite.
// Callers loop in the shell so each breakpoint runs in its own process.
import { chromium } from "playwright";
import { mkdirSync, statSync, existsSync } from "node:fs";

const path = process.argv[2] ?? "/";
const name = process.argv[3] ?? "page";
const w = Number(process.argv[4] ?? 1280);
const h = Number(process.argv[5] ?? 900);
const label = process.argv[6] ?? "desktop";
const base = process.env.SHOT_BASE ?? "http://localhost:3000";
const outDir = "docs/screenshots";
mkdirSync(outDir, { recursive: true });

const file = `${outDir}/${name}-${label}.png`;
const MIN_BYTES = 30_000;

let bytes = 0;
for (let attempt = 1; attempt <= 6 && bytes < MIN_BYTES; attempt++) {
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({
      viewport: { width: w, height: h },
      locale: "en-US",
    });
    const page = await ctx.newPage();
    await page
      .goto(`${base}${path}`, { waitUntil: "domcontentloaded" })
      .catch(() => {});
    await page.waitForTimeout(5000);
    await page.screenshot({ path: file, fullPage: true });
  } finally {
    await browser.close();
  }
  bytes = existsSync(file) ? statSync(file).size : 0;
  if (bytes < MIN_BYTES) console.log(`  retry ${label} (${bytes}B)`);
}

console.log(`${bytes >= MIN_BYTES ? "saved" : "WARN blank"} ${name}-${label}.png (${bytes}B)`);
if (bytes < MIN_BYTES) process.exitCode = 1;
