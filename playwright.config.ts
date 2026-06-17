import { defineConfig, devices } from "@playwright/test";

/**
 * E2E config. Runs against an already-running app (dev or prod) at
 * E2E_BASE_URL (default http://localhost:3000). The app needs a seeded MongoDB.
 * For production verification: E2E_BASE_URL=https://<app>.vercel.app npx playwright test
 */
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  timeout: 45_000,
  use: {
    baseURL,
    locale: "en-US",
    trace: "on-first-retry",
    // --disable-gpu keeps this machine's headless-shell stable.
    launchOptions: { args: ["--disable-gpu"] },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
});
