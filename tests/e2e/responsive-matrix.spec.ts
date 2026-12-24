import { expect, test } from "@playwright/test";

const routes = [
  { path: "/", name: "homepage" },
  { path: "/journeys", name: "journey directory" },
  { path: "/destinations", name: "destination directory" },
  { path: "/destination/Kerala", name: "destination guide" },
  { path: "/experiences", name: "experience directory" },
  { path: "/experience/Cultural%20journeys", name: "experience category" },
  { path: "/trip-planner", name: "trip planner" },
  { path: "/holiday-matchmaker", name: "holiday matchmaker" },
  { path: "/offers", name: "offers" },
  { path: "/journal", name: "travel journal" },
  { path: "/contact", name: "contact page" },
  { path: "/admin", name: "content studio preview" },
];

const widths = [320, 390, 768, 1024, 1440];

for (const route of routes) {
  test(route.name + " fits supported responsive widths", async ({ page }) => {
    test.setTimeout(90_000);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route.path, { waitUntil: "domcontentloaded" });
      await page.locator("main").waitFor();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(
        dimensions.content,
        route.path + " overflows at " + width + "px (" + dimensions.content + "px content / " + dimensions.viewport + "px viewport)",
      ).toBeLessThanOrEqual(dimensions.viewport);
    }
  });
}
