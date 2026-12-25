import { expect, test } from "@playwright/test";

const routes = [
  "/", "/journeys", "/journeys?destination=Kerala", "/destinations",
  "/destination/Kerala", "/destination/Bali", "/destination/Japan", "/destination/Nepal",
  "/experience/Cultural%20journeys", "/experiences", "/trip-planner", "/holiday-matchmaker",
  "/plan-a-trip", "/fit", "/college-trips", "/school-tours", "/pilgrimage",
  "/group-trips", "/bike-tours", "/offers", "/journal", "/story-of-travel", "/gallery",
  "/account", "/partner/sign-in", "/partners", "/portal", "/about", "/contact",
  "/corporate-travel", "/educational-travel", "/privacy", "/terms", "/admin",
];

for (const path of routes) {
  test(path + " renders a usable page on direct navigation", async ({ page }) => {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const main = page.locator("main").first();
    await expect(main).toBeVisible();
    await expect(main.locator("h1").first()).toBeVisible();
    const text = await main.innerText();
    expect(text.trim().length, path + " should render meaningful page content").toBeGreaterThan(40);
  });
}
