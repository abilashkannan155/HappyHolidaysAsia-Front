import { expect, test } from "@playwright/test";

test("Disha updates traveller, budget and date preferences from a natural-language message", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open Disha AI travel planner" }).click();
  const panel = page.locator(".disha-panel");
  const message = panel.getByRole("textbox", { name: "Message Disha" });
  await message.fill("We are 4 adults and 2 children, a family trip for 5 days, budget ₹50,000 per person, from 2027-03-10 to 2027-03-16");
  await panel.getByRole("button", { name: "Send message" }).click();

  await expect(panel.getByText(/I’ve updated your trip/i)).toBeVisible();
  const planner = panel.locator(".disha-planner");
  await expect(planner).toBeVisible();
  const fields = planner.locator("select");
  await expect(fields.nth(0)).toHaveValue("Family");
  await expect(fields.nth(2)).toHaveValue("4");
  await expect(fields.nth(3)).toHaveValue("2");
  await expect(fields.nth(4)).toHaveValue("4–6 days");
  await expect(fields.nth(6)).toHaveValue("₹35,000–₹75,000");
  await expect(planner.locator(".disha-budget-controls input[type=number]")).toHaveValue("50000");
  await expect(panel.locator('input[type="date"]').nth(0)).toHaveValue("2027-03-10");
  await expect(panel.locator('input[type="date"]').nth(1)).toHaveValue("2027-03-16");
});
