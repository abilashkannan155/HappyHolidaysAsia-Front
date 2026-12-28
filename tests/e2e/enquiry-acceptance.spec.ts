import { expect, test } from "@playwright/test";

async function openJourneyEnquiry(page: import("@playwright/test").Page) {
  await page.goto("/journey/kerala-backwater-and-hills");
  await page.getByRole("button", { name: "Enquire about this trip" }).click();
  return page.getByRole("dialog");
}

async function completeRequiredDetails(dialog: import("@playwright/test").Locator) {
  await dialog.getByLabel("Your name").fill("Demo Traveller");
  await dialog.getByLabel("Email address").fill("traveller@example.com");
  await dialog.getByLabel("Phone / WhatsApp").fill("+919876543210");
  await dialog.getByLabel("I agree to be contacted about this travel enquiry.").check();
}

test("enquiry blocks incomplete details and missing consent", async ({ page }) => {
  const dialog = await openJourneyEnquiry(page);
  await dialog.getByRole("button", { name: "Review enquiry" }).click();

  await expect(dialog.getByRole("alert")).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Start with the details." })).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Review your enquiry." })).toHaveCount(0);
});

test("enquiry review can be edited without losing entered details", async ({ page }) => {
  const dialog = await openJourneyEnquiry(page);
  await completeRequiredDetails(dialog);
  await dialog.getByRole("button", { name: "Review enquiry" }).click();

  await expect(dialog.getByRole("heading", { name: "Review your enquiry." })).toBeVisible();
  await dialog.getByRole("button", { name: /Edit details/ }).click();
  await expect(dialog.getByLabel("Your name")).toHaveValue("Demo Traveller");
  await expect(dialog.getByLabel("Email address")).toHaveValue("traveller@example.com");
  await expect(dialog.getByLabel("Phone / WhatsApp")).toHaveValue("+919876543210");
  await expect(dialog.getByLabel("I agree to be contacted about this travel enquiry.")).toBeChecked();
});

test("enquiry submission remains an explicitly temporary demo preview", async ({ page }) => {
  let apiRequests = 0;
  await page.route("**/api/**", route => {
    apiRequests += 1;
    return route.abort();
  });
  await page.addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  const dialog = await openJourneyEnquiry(page);
  await completeRequiredDetails(dialog);
  await dialog.getByRole("button", { name: "Review enquiry" }).click();
  await dialog.getByRole("button", { name: "Submit enquiry" }).click();

  await expect(dialog.getByText(/frontend demo/i)).toBeVisible();
  await expect(dialog.getByText(/have not been sent or stored/i)).toBeVisible();
  await expect(dialog.getByText(/DEMO-[A-Z0-9]+/)).toBeVisible();
  expect(apiRequests).toBe(0);
  const stored = await page.evaluate(() => Object.keys(localStorage));
  expect(stored.some(key => /enquir/i.test(key))).toBe(false);
});

test("WhatsApp contact links use the configured demo contact and open securely", async ({ page }) => {
  await page.goto("/");
  const floating = page.locator(".global-whatsapp-contact");
  const footer = page.locator(".footer-whatsapp");

  await expect(floating).toBeVisible();
  await expect(floating).toHaveAttribute("href", /^https:\/\/wa\.me\/919895210343/);
  await expect(floating).toHaveAttribute("target", "_blank");
  await expect(floating).toHaveAttribute("rel", /noreferrer/);
  await expect(footer).toHaveAttribute("href", /^https:\/\/wa\.me\/919895210343/);
});
