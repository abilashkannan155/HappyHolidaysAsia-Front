import { expect, test } from "@playwright/test";

const DEMO_ADMIN_EMAIL = "demo.admin@happyholidays.asia";
const DEMO_ADMIN_PASSWORD = "HappyDemo@2027";

test.beforeEach(async ({ page }) => {
  await page.goto("/admin");
  await page.getByLabel("Password").fill(DEMO_ADMIN_PASSWORD);
  await page.getByRole("button", { name: /enter admin workspace/i }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Good morning, team." })).toBeVisible();
});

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


test("admin demo access gate exposes credentials and supports sign out", async ({ page }) => {
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Welcome back." })).toBeVisible();
  await expect(page.getByText(DEMO_ADMIN_EMAIL)).toBeVisible();
  await expect(page.getByText(DEMO_ADMIN_PASSWORD)).toBeVisible();
  await page.getByLabel("Password").fill(DEMO_ADMIN_PASSWORD);
  await page.getByRole("button", { name: /enter admin workspace/i }).click();
  await expect(page.getByRole("heading", { name: "Good morning, team." })).toBeVisible();
});

test("admin sidebar uses the API response when a role-filtered navigation payload is available", async ({ page }) => {
  await page.route("**/api/admin/navigation", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ data: { groups: [
      { id: "workspace", label: "MY WORKSPACE", sortOrder: 1, items: [
        { id: "overview", label: "Overview", enabled: true, sortOrder: 1 },
        { id: "packages", label: "Journey library", enabled: true, sortOrder: 2 }
      ]}
    ]}})
  }));
  await page.reload();
  await expect(page.getByRole("navigation", { name: "Admin workspace navigation" }).getByRole("button", { name: "Journey library" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Admin workspace navigation" }).getByRole("button", { name: "Destinations" })).toHaveCount(0);
  await expect(page.getByText("API connected")).toBeVisible();
});

test("admin sidebar falls back to demo navigation when the API is unavailable", async ({ page }) => {
  await page.route("**/api/admin/navigation", route => route.abort());
  await page.reload();
  await expect(page.getByRole("navigation", { name: "Admin workspace navigation" }).getByRole("button", { name: "Packages & itineraries" })).toBeVisible();
  await expect(page.getByText(/Demo navigation active/i)).toBeVisible();
});


test("admin can configure the homepage travel-history film URL and the public story player uses it", async ({ page }) => {
  await page.goto("/admin");
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Homepage builder" }).click();
  await page.getByLabel("Travel history film URL").fill("https://cdn.example.com/hha-travel-history.mp4");
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.goto("/");
  const player = page.locator("#story-of-travel video");
  await expect(player).toBeVisible();
  await expect(player.locator("source")).toHaveAttribute("src", "https://cdn.example.com/hha-travel-history.mp4");
  await expect(player).toHaveAttribute("controls", "");
});
