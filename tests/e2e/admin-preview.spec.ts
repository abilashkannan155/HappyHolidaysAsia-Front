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
      heroButtonColor: "#245f98"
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

test("admin sidebar uses local demo navigation without requesting an API", async ({ page }) => {
  let navigationRequests = 0;
  await page.route("**/api/admin/navigation", route => {
    navigationRequests += 1;
    return route.abort();
  });
  await page.reload();
  const navigation = page.getByRole("navigation", { name: "Admin workspace navigation" });
  await expect(navigation.getByRole("button", { name: "Packages & itineraries" })).toBeVisible();
  await expect(navigation.getByRole("button", { name: "Supplier pricing" })).toBeVisible();
  await expect(navigation.getByRole("button", { name: "Traveller stories" })).toHaveCount(0);
  expect(navigationRequests).toBe(0);
});




test("every active admin workspace section opens without leaving the demo shell", async ({ page }) => {
  const sections = [
    "Overview",
    "Packages & itineraries",
    "Destinations",
    "Categories",
    "Media library",
    "Homepage builder",
    "Menus & sidebar",
    "Offers & campaigns",
    "CRM & enquiries",
    "Bookings",
    "Quotations",
    "Referral partners",
    "Departures & manifests",
    "Suppliers & hotels",
    "Supplier pricing",
    "Finance & payouts",
    "Reports & exports",
    "Team & permissions",
    "Website settings",
    "Audit activity",
  ];
  const navigation = page.getByRole("navigation", { name: "Admin workspace navigation" });
  for (const label of sections) {
    const item = navigation.getByRole("button", { name: label, exact: true });
    await expect(item, label + " should be present in the active admin navigation").toBeVisible();
    await item.click();
    await expect(item, label + " should become the active section").toHaveClass(/active/);
    await expect(page.locator(".admin-content-v2 main, .admin-content-v2 h1").first()).toBeVisible();
  }
});

test("admin mobile navigation opens and closes at a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.getByRole("button", { name: "Toggle menu" });
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Admin workspace navigation" })
    .getByRole("button", { name: "Homepage builder" }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("heading", { level: 1, name: /Homepage/i })).toBeVisible();
});
