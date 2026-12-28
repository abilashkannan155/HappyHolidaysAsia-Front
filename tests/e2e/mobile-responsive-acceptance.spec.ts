import { expect, test } from "@playwright/test";

const viewports = [
  { width: 320, height: 740 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
];

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page, label: string) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));
  expect(
    Math.max(dimensions.document, dimensions.body),
    label + " overflow: " + JSON.stringify(dimensions),
  ).toBeLessThanOrEqual(dimensions.viewport);
}

test("public home, destination and journey pages fit common mobile and tablet widths", async ({ page }) => {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    for (const path of ["/", "/destination/Kerala", "/journeys", "/offers", "/partners"]) {
      await page.goto(path);
      await expect(page.locator("main")).toBeVisible();
      await expectNoHorizontalOverflow(page, path + " at " + viewport.width + "px");
    }
  }
});

test("mobile navigation opens, exposes its links and dismisses with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  const toggle = page.locator("button.menu-toggle");
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("journey enquiry dialog fits mobile viewport and remains usable", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/journey/kerala-backwater-and-hills");
  await page.getByRole("button", { name: "Enquire about this trip" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Your name")).toBeVisible();
  const dimensions = await dialog.evaluate(element => {
    const rect = element.getBoundingClientRect();
    return { left: rect.left, right: rect.right, width: rect.width };
  });
  expect(dimensions.left).toBeGreaterThanOrEqual(0);
  expect(dimensions.right).toBeLessThanOrEqual(320);
  expect(dimensions.width).toBeGreaterThan(0);
});

test("admin demo workspace fits mobile and tablet widths without horizontal page overflow", async ({ page }) => {
  await page.goto("/admin");
  await page.getByLabel("Password").fill("HappyDemo@2027");
  await page.getByRole("button", { name: /enter admin workspace/i }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Good morning, team." })).toBeVisible();

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await expectNoHorizontalOverflow(page, "admin dashboard at " + viewport.width + "px");
    const navigation = page.getByRole("navigation", { name: "Admin workspace navigation" });
    if (viewport.width <= 760) {
      const menu = page.getByRole("button", { name: "Toggle menu" });
      await expect(menu).toBeVisible();
      await menu.click();
      await expect(menu).toHaveAttribute("aria-expanded", "true");
      await expect(navigation).toBeVisible();
      await navigation.getByRole("button", { name: "Referral partners" }).click();
      await expect(menu).toHaveAttribute("aria-expanded", "false");
    } else {
      await expect(navigation).toBeVisible();
      await navigation.getByRole("button", { name: "Referral partners" }).click();
    }
    await expect(page.getByRole("heading", { level: 1, name: "Referral partners" })).toBeVisible();
    await expectNoHorizontalOverflow(page, "admin referral workspace at " + viewport.width + "px");
  }
});
