import { expect, test } from "@playwright/test";

test("Disha updates traveller, budget and date preferences from a natural-language message", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open Disha AI travel planner" }).click();
  const panel = page.locator(".disha-panel");
  const message = panel.getByRole("textbox", { name: "Message Disha" });
  await message.fill("We are 4 adults and 2 children, a family trip for 5 days, budget ₹50,000 per person, from 2027-03-10 to 2027-03-16");
  await panel.getByRole("button", { name: "Send message" }).click();

  await expect(panel.getByText(/I’ve updated your trip/i)).toBeVisible();
  await expect(panel.locator(".disha-planner")).toBeVisible();
  const reply = panel.locator(".disha-message.disha").last();
  await expect(reply).toContainText("set traveller type to Family");
  await expect(reply).toContainText("set adults to 4");
  await expect(reply).toContainText("set children to 2");
  await expect(reply).toContainText("set trip length to 4–6 days");
  await expect(reply).toContainText("set budget range to ₹35,000–₹75,000");
  await expect(reply).toContainText("set budget per person to ₹50,000");
  await expect(reply).toContainText("set departure date to 2027-03-10");
  await expect(reply).toContainText("set return date to 2027-03-16");
});
