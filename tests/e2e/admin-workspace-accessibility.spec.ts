import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const adminSections = [
  "Packages & itineraries",
  "Destinations",
  "Media library",
  "Homepage builder",
  "Menus & sidebar",
  "Offers & campaigns",
  "CRM & enquiries",
  "Bookings",
  "Quotations",
  "Referral partners",
  "Departures & manifests",
  "Suppliers & hotels",
  "Supplier pricing",
  "Finance & payouts",
  "Reports & exports",
  "Team & permissions",
  "Website settings",
  "Audit activity",
];

test("all admin workspace sections have no critical or serious WCAG 2.1 A/AA violations", async ({ page }) => {
  await page.goto("/admin");
  await page.getByLabel("Password").fill("HappyDemo@2027");
  await page.getByRole("button", { name: /enter admin workspace/i }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Good morning, team." })).toBeVisible();

  const navigation = page.getByRole("navigation", { name: "Admin workspace navigation" });
  const failures: Array<{ section: string; violations: Array<{ id: string; impact: string; help: string; affected: string[] }> }> = [];

  for (const section of adminSections) {
    await navigation.getByRole("button", { name: section, exact: true }).click();
    await expect(navigation.getByRole("button", { name: section, exact: true })).toHaveClass(/active/);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const violations = results.violations
      .filter(item => item.impact === "critical" || item.impact === "serious")
      .map(item => ({
        id: item.id,
        impact: item.impact ?? "unknown",
        help: item.help,
        affected: item.nodes.map(node => node.target.join(" ")).slice(0, 8),
      }));

    if (violations.length) failures.push({ section, violations });
  }

  expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
});
