import { expect, test } from "@playwright/test";

test("admin content studio keeps the public site English-only", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1, name: "Good morning, team." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Markets & translations" })).toHaveCount(0);
  await page.getByRole("button", { name: "Website settings" }).click();
  await expect(page.getByText(/public website is English-only/i)).toBeVisible();
  const language = page.getByLabel("default Language");
  await expect(language).toHaveValue("English");
  await expect(language).toBeDisabled();
});

test("homepage and navigation CMS preview drafts persist after reload", async ({ page }) => {
  await page.goto("/admin");
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Homepage builder" }).click();
  await page.getByLabel("Headline").fill("Travel begins with your story.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText(/saved in this browser preview only/i)).toBeVisible();

  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Menus & sidebar" }).click();
  await page.locator('.admin-builder-row input[aria-label="Menu label"]').first().fill("Start here");
  await page.getByRole("button", { name: "Save navigation draft" }).click();

  await page.reload();
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Homepage builder" }).click();
  await expect(page.getByLabel("Headline")).toHaveValue("Travel begins with your story.");
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Menus & sidebar" }).click();
  await expect(page.locator('.admin-builder-row input[aria-label="Menu label"]').first()).toHaveValue("Start here");
});

test("media uploads are clearly labelled as local preview", async ({ page }) => {
  await page.goto("/admin");
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Media library" }).click();
  await expect(page.getByText("Your media workspace is ready")).toBeVisible();
});


test("admin enforces English even when older preview storage contains another language", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("happy-holidays-asia:admin-settings:v1", JSON.stringify({
      brand: "Happy Holidays Asia",
      email: "",
      whatsapp: "",
      defaultCurrency: "INR",
      defaultLanguage: "Arabic",
      timezone: "Asia/Kolkata",
      seo: "Thoughtful journeys across Asia"
    }));
  });
  await page.goto("/admin");
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Website settings" }).click();
  await expect(page.getByLabel("default Language")).toHaveValue("English");
});
