import { expect, test } from "@playwright/test";

const password = "HappyDemo@2027";

test.beforeEach(async ({ page }) => {
  await page.goto("/admin");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /enter admin workspace/i }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Good morning, team." })).toBeVisible();
});

test("referral partner records are browser-local previews and do not imply real attribution or payouts", async ({ page }) => {
  const navigation = page.getByRole("navigation", { name: "Admin workspace navigation" });
  await navigation.getByRole("button", { name: "Referral partners" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Referral partners" })).toBeVisible();
  await expect(page.getByText("Commission and payout preview")).toBeVisible();
  await expect(page.getByText("Attributed bookings")).toBeVisible();
  await expect(page.getByText("Not connected")).toBeVisible();
  await expect(page.getByText("Demo only")).toBeVisible();

  await page.getByRole("button", { name: "Add record" }).click();
  const dialog = page.getByRole("dialog", { name: "Create partner" });
  await dialog.getByLabel("Name / title").fill("Community Travel Referrer");
  await dialog.getByLabel("Summary / detail").fill("Illustrative referral partner record for the frontend demo.");
  await dialog.getByLabel("Assigned owner").fill("Demo sales team");
  await dialog.getByLabel("Amount (INR)").fill("0");
  await dialog.getByRole("button", { name: "Save preview" }).click();

  await expect(page.getByRole("cell", { name: /Community Travel Referrer/ })).toBeVisible();
  await expect(page.getByText(/saved in this browser preview/i)).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Good morning, team." })).toBeVisible();
  await navigation.getByRole("button", { name: "Referral partners" }).click();
  await expect(page.getByRole("cell", { name: /Community Travel Referrer/ })).toBeVisible();
  await expect(page.getByText("Not connected")).toBeVisible();
  await expect(page.getByText("Demo only")).toBeVisible();
});
