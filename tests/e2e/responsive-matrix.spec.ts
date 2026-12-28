import { expect, test } from "@playwright/test";

const routes = [
  { path: "/", name: "homepage" },
  { path: "/journeys", name: "journey directory" },
  { path: "/destinations", name: "destination directory" },
  { path: "/destination/Kerala", name: "destination guide" },
  { path: "/experiences", name: "experience directory" },
  { path: "/experience/Cultural%20journeys", name: "experience category" },
  { path: "/trip-planner", name: "trip planner" },
  { path: "/plan-a-trip", name: "custom trip request" },
  { path: "/fit", name: "independent trip request" },
  { path: "/partners", name: "referral partner page" },
  { path: "/portal", name: "traveller and partner portal" },
  { path: "/corporate-travel", name: "corporate travel" },
  { path: "/holiday-matchmaker", name: "holiday matchmaker" },
  { path: "/offers", name: "offers" },
  { path: "/school-tours", name: "school tour request" },
  { path: "/bike-tours", name: "bike tour request" },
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
        offenders: Array.from(document.body.querySelectorAll("*"))
          .map(element => {
            const rect = element.getBoundingClientRect();
            return { tag: element.tagName, className: typeof element.className === "string" ? element.className : "", left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) };
          })
          .filter(element => element.width > 0 && (element.left < -2 || element.right > document.documentElement.clientWidth + 2))
          .sort((a, b) => b.right - a.right)
          .slice(0, 5),
      }));
      expect(
        dimensions.content,
        route.path + " overflows at " + width + "px (" + dimensions.content + "px content / " + dimensions.viewport + "px viewport): " + JSON.stringify(dimensions.offenders),
      ).toBeLessThanOrEqual(dimensions.viewport);
    }
  });
}
