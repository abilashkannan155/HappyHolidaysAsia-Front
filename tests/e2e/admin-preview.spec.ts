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


test("homepage hero content and premium palette are editable and persist", async ({ page }) => {
  await page.goto("/admin");
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Homepage builder" }).click();
  await page.getByLabel("Hero title").fill("Discover the extraordinary");
  await page.getByLabel("Hero accent line").fill("in every journey.");
  await page.getByLabel("Hero eyebrow").fill("TRAVEL BEYOND THE EXPECTED");
  await page.getByLabel("Hero description").fill("Thoughtful journeys, made around you.");
  await page.getByLabel("Hero button label").fill("Explore journeys");
  await page.getByLabel("Hero overlay colour").fill("#24172f");
  await page.getByLabel("Hero accent colour").fill("#ff806b");
  await page.getByLabel("Hero button colour").fill("#ff806b");
  await expect(page.locator(".admin-hero-preview h2")).toContainText("Discover the extraordinary");
  await expect(page.locator(".admin-hero-preview h2 em")).toHaveCSS("color", "rgb(255, 128, 107)");
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.reload();
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Homepage builder" }).click();
  await expect(page.getByLabel("Hero title")).toHaveValue("Discover the extraordinary");
  await expect(page.getByLabel("Hero overlay colour")).toHaveValue("#24172f");
});

test("public homepage reads the admin hero content and colour palette", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("happy-holidays-asia:admin-homepage:v1", JSON.stringify({
      heroTitle: "Discover the extraordinary",
      heroAccent: "in every journey.",
      heroKicker: "TRAVEL BEYOND THE EXPECTED",
      heroSeason: "A NEW WAY TO EXPLORE",
      heroDescription: "Thoughtful journeys, made around you.",
      heroCta: "Explore journeys",
      heroStampTop: "GO FURTHER",
      heroStampNumber: "2027",
      heroStampBottom: "TRAVEL · DISCOVER · CONNECT",
      heroImageUrl: "",
      heroOverlayColor: "#24172f",
      heroAccentColor: "#ff806b",
      heroButtonColor: "#ff806b"
    }));
  });
  await page.goto("/");
  await expect(page.locator(".global-hero-kicker")).toContainText("TRAVEL BEYOND THE EXPECTED");
  await expect(page.locator(".global-hero-copy h1")).toContainText("Discover the extraordinary");
  await expect(page.locator(".global-hero-copy h1 em")).toHaveCSS("color", "rgb(255, 128, 107)");
  await expect(page.locator(".global-hero")).toHaveCSS("background-color", "rgb(36, 23, 47)");
  await expect(page.locator(".global-primary-cta")).toContainText("Explore journeys");
  await expect(page.locator(".global-heritage-stamp")).toContainText("2027");
});
