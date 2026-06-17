import { type Page, type BrowserContext, expect } from "@playwright/test";

/** Collects console.error + pageerror messages so a test can assert none. */
export function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

export function expectNoConsoleErrors(errors: string[]) {
  // Ignore benign noise (e.g. favicon, browser extension chatter).
  const real = errors.filter(
    (e) => !/favicon|ERR_INTERNET_DISCONNECTED/i.test(e),
  );
  expect(real, `console errors:\n${real.join("\n")}`).toHaveLength(0);
}

/** Pre-mark the guided tours as seen so they don't overlay flow tests. */
export async function dismissTours(context: BrowserContext) {
  await context.addInitScript(() => {
    try {
      localStorage.setItem("nesthunt-tour-search", "1");
      localStorage.setItem("nesthunt-tour-agent", "1");
    } catch {
      /* ignore */
    }
  });
}

export async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.fill("input#email", email);
  await page.fill("input#password", "Demo1234!");
  await page.click('button[type=submit]');
  await page.waitForURL("**/", { timeout: 15_000 }).catch(() => {});
}
