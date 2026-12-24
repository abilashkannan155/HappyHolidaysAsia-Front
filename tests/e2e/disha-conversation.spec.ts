import { expect, test } from "@playwright/test";

test("Disha updates traveller, budget and date preferences from a natural-language message", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open Disha AI travel planner" }).click();
  const panel = page.locator(".disha-panel");
  const message = panel.getByRole("textbox", { name: "Message Disha" });
  await message.fill("We are 4 adults and 2 children, a family trip for 5 days, budget ₹50,000 per person, from 2027-03-10 to 2027-03-16");
  await panel.getByRole("button", { name: "Send message" }).click();

  await expect(panel.getByText(/I’ve updated your trip/i)).toBeVisible();
  await expect(panel.getByLabel("Traveller type")).toHaveValue("Family");
  await expect(panel.getByLabel("Adults")).toHaveValue("4");
  await expect(panel.getByLabel("Children")).toHaveValue("2");
  await expect(panel.getByLabel("Trip length")).toHaveValue("4–6 days");
  await expect(panel.getByLabel("Budget per person")).toHaveValue("₹35,000–₹75,000");
  await expect(panel.locator('input[type="date"]').nth(0)).toHaveValue("2027-03-10");
  await expect(panel.locator('input[type="date"]').nth(1)).toHaveValue("2027-03-16");
});
