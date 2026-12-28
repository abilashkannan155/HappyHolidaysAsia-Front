import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

async function expectNoSeriousA11yViolations(page: import("@playwright/test").Page, surface: string) {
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
  expect(violations, surface + ": " + JSON.stringify(violations, null, 2)).toEqual([]);
}

test("Disha assistant open state has no critical or serious WCAG violations", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Ask Disha AI/i }).click();
  await expect(page.locator(".disha-panel")).toBeVisible();
  await expectNoSeriousA11yViolations(page, "Disha assistant");
});

test("journey enquiry dialog has no critical or serious WCAG violations", async ({ page }) => {
  await page.goto("/journey/kerala-backwater-and-hills");
  await page.getByRole("button", { name: "Enquire about this trip" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expectNoSeriousA11yViolations(page, "Journey enquiry dialog");
});

test("admin demo overview has no critical or serious WCAG violations", async ({ page }) => {
  await page.goto("/admin");
  await page.getByLabel("Password").fill("HappyDemo@2027");
  await page.getByRole("button", { name: /enter admin workspace/i }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Good morning, team." })).toBeVisible();
  await expectNoSeriousA11yViolations(page, "Admin demo overview");
});

test("mobile navigation supports keyboard dismissal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: /open menu/i });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /open menu/i })).toHaveAttribute("aria-expanded", "false");
});
