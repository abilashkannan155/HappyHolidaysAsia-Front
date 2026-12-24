import { expect, test } from "@playwright/test";

test("homepage renders its primary travel proposition", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main h1").first()).toBeVisible();
  await expect(page).toHaveTitle(/Happy Holidays Asia/i);
});

test("destination guide opens its matching experience category", async ({ page }) => {
  await page.goto("/destination/Kerala");
  await expect(page.getByRole("heading", { level: 1, name: /Kerala, waiting to be discovered/i })).toBeVisible();
  await page.getByRole("button", { name: /Cultural journeys/i }).click();
  await expect(page).toHaveURL(/\/experience\/Cultural%20journeys$/);
  await expect(page.locator("main h1")).toBeVisible();
});

test("journey details support direct deep links", async ({ page }) => {
  await page.goto("/journey/kerala-backwater-and-hills");
  await expect(page.getByRole("heading", { level: 1, name: /Kerala, slowly and beautifully/i })).toBeVisible();
  await page.getByRole("main").getByRole("button", { name: /All journeys/i }).click();
  await expect(page).toHaveURL(/\/journeys$/);
});

test("destination routes return to the destination directory", async ({ page }) => {
  await page.goto("/destination/Japan");
  await expect(page.locator("main h1")).toBeVisible();
  await page.getByRole("main").getByRole("button", { name: "← All destinations" }).click();
  await expect(page).toHaveURL(/\/destinations$/);
});

test("mobile homepage has no horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});

test("install manifest is served with the expected application identity", async ({ request }) => {
  const response = await request.get("/site.webmanifest");
  expect(response.ok()).toBeTruthy();
  const manifest = await response.json();
  expect(manifest.name).toBe("Happy Holidays Asia");
  expect(manifest.start_url).toBe("/");
});
