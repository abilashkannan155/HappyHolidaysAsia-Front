import AxeBuilder from "@axe-core/playwright";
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
  { path: "/offers", name: "offers" },
  { path: "/partners", name: "referral partner page" },
  { path: "/contact", name: "contact page" },
];

for (const route of routes) {
  test(route.name + " has no critical or serious WCAG violations", async ({ page }) => {
    await page.goto(route.path, { waitUntil: "domcontentloaded" });
    await page.locator("main").waitFor();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const violations = results.violations
      .filter(item => item.impact === "critical" || item.impact === "serious")
      .map(item => ({
        id: item.id,
        impact: item.impact,
        help: item.help,
        affected: item.nodes.map(node => node.target.join(" ")).slice(0, 8),
      }));
    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
  });
}
