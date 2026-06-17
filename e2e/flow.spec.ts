import { test, expect } from "@playwright/test";
import {
  trackConsoleErrors,
  expectNoConsoleErrors,
  dismissTours,
  login,
} from "./helpers";

test.beforeEach(async ({ context }) => {
  await dismissTours(context);
});

test("guest can browse and filter listings", async ({ page }) => {
  const errors = trackConsoleErrors(page);
  await page.goto("/");
  // listing cards render
  await expect(page.locator("a[href^='/property/']").first()).toBeVisible({
    timeout: 15_000,
  });
  // result count chip is present
  await expect(page.getByText(/homes$/i).first()).toBeVisible();
  // open a listing detail
  await page.locator("a[href^='/property/']").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText(/The neighborhood|La zona/)).toBeVisible();
  expectNoConsoleErrors(errors);
});

test("buyer can save a favorite and see it on the Saved page", async ({
  page,
}) => {
  const errors = trackConsoleErrors(page);
  await login(page, "user@nesthunt.dev");

  await page.goto("/");
  const firstCard = page.locator("a[href^='/property/']").first();
  await expect(firstCard).toBeVisible({ timeout: 15_000 });
  // click the save heart on the first card
  await page
    .locator("[data-tour='first-card']")
    .getByRole("button", { name: /save/i })
    .click();
  await page.waitForTimeout(600);

  await page.goto("/saved");
  await expect(page.locator("a[href^='/property/']").first()).toBeVisible({
    timeout: 15_000,
  });
  expectNoConsoleErrors(errors);
});

test("agent can publish a listing and then delete it", async ({ page }) => {
  const errors = trackConsoleErrors(page);
  await login(page, "agent@nesthunt.dev");

  await page.goto("/agent/new");
  // Unique street address — the dashboard card shows the address, not the title.
  const addr = `${Date.now()} Test Way`;
  await page.getByLabel(/Listing title|Título/).fill("E2E Test Listing");
  await page
    .getByLabel(/Description|Descripción/)
    .fill("Automated end-to-end test listing — created and removed by the suite.");
  await page.getByLabel(/Price/).fill("450000");
  await page.getByLabel(/^sqft$/).fill("1800");
  await page.getByLabel(/Street address|Dirección/).fill(addr);
  await page.getByLabel(/Neighborhood|Barrio/).fill("Montford");
  await page.getByLabel(/ZIP|postal/).fill("28801");
  await page.getByRole("button", { name: /Publish listing|Publicar propiedad/ }).click();

  // back on the dashboard, the new listing shows (matched by its address)
  await page.waitForURL("**/agent", { timeout: 15_000 });
  await expect(page.getByText(addr)).toBeVisible({ timeout: 15_000 });

  // clean up: delete it (accept the confirm dialog)
  page.on("dialog", (d) => d.accept());
  const card = page
    .locator("div.rounded-3xl")
    .filter({ hasText: addr })
    .last();
  await card.getByRole("button", { name: /Delete|Eliminar/ }).click();
  await expect(page.getByText(addr)).toBeHidden({ timeout: 10_000 });
  expectNoConsoleErrors(errors);
});

test("guided tour appears on first visit and is dismissable", async ({
  browser,
}) => {
  // Fresh context WITHOUT dismissing tours.
  const context = await browser.newContext({ locale: "en-US" });
  const page = await context.newPage();
  const errors = trackConsoleErrors(page);
  await page.goto("/");
  // coach-mark dialog auto-starts
  const dialog = page.locator('[role="dialog"][aria-modal="true"]');
  await expect(dialog).toBeVisible({ timeout: 8_000 });
  await expect(dialog.getByText(/Filter to your home/)).toBeVisible();
  // advance then skip
  await dialog.getByRole("button", { name: /^Next$/ }).click();
  await dialog.getByRole("button", { name: /Skip tour/ }).click();
  await expect(dialog).toBeHidden();
  expectNoConsoleErrors(errors);
  await context.close();
});
