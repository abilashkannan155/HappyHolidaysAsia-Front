import { expect, test } from "@playwright/test";

test("homepage renders its primary travel proposition", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main h1").first()).toBeVisible();
  await expect(page).toHaveTitle(/Happy Holidays Asia/i);
});

test("destination guide opens its matching experience category", async ({ page }) => {
  await page.goto("/destination/Kerala");
  await expect(page.getByRole("heading", { level: 1, name: /Kerala, waiting to be discovered/i })).toBeVisible();
  await page.getByRole("button", { name: /Cultural journeys/i }).click();
  await expect(page).toHaveURL(/\/experience\/Cultural%20journeys$/);
  await expect(page.locator("main h1")).toBeVisible();
});

test("journey details support direct deep links", async ({ page }) => {
  await page.goto("/journey/kerala-backwater-and-hills");
  await expect(page.getByRole("heading", { level: 1, name: /Kerala, slowly and beautifully/i })).toBeVisible();
  await page.getByRole("main").getByRole("button", { name: /All journeys/i }).click();
  await expect(page).toHaveURL(/\/journeys$/);
});

test("destination routes return to the destination directory", async ({ page }) => {
  await page.goto("/destination/Japan");
  await expect(page.locator("main h1")).toBeVisible();
  await page.getByRole("main").getByRole("button", { name: "← All destinations" }).click();
  await expect(page).toHaveURL(/\/destinations$/);
});

test("mobile homepage has no horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});

test("install manifest is served with the expected application identity", async ({ request }) => {
  const response = await request.get("/site.webmanifest");
  expect(response.ok()).toBeTruthy();
  const manifest = await response.json();
  expect(manifest.name).toBe("Happy Holidays Asia");
  expect(manifest.start_url).toBe("/");
});

test("destination guide identifies demo editorial content when the CMS is unavailable", async ({ page }) => {
  await page.goto("/destination/Japan");
  await expect(page.getByTestId("destination-guide-source")).toHaveText("DEMO EDITORIAL");
});

test("destination guide remains local demo content without calling a CMS API", async ({ page }) => {
  let apiRequests = 0;
  await page.route("**/api/**", route => {
    apiRequests += 1;
    return route.abort();
  });
  await page.goto("/destination/Kerala");
  await expect(page.getByTestId("destination-guide-source")).toHaveText("DEMO EDITORIAL");
  expect(apiRequests).toBe(0);
});

test("invalid destination guide payload falls back to reviewed demo content", async ({ page }) => {
  await page.route("**/api/public/destinations/Kerala/guide", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      data: {
        name: "Kerala",
        lead: "Untrusted remote content.",
        culture: "Culture",
        food: "Food",
        heritage: "Heritage",
        stay: "Stay",
        gallery: [{ url: "http://insecure.example/image.jpg", alt: "Insecure image" }],
        history: "History",
        tips: ["Tip"],
        seasons: [{ label: "Season", period: "Period", detail: "Detail" }],
        essentials: [{ label: "Essential", value: "Value" }]
      }
    })
  }));
  await page.goto("/destination/Kerala");
  await expect(page.getByTestId("destination-guide-source")).toHaveText("DEMO EDITORIAL");
  await expect(page.getByText(/A journey through green hill country/)).toBeVisible();
});


test("the public site is English-only and has no language switcher", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator(".locale-select")).toHaveCount(0);
  await expect(page.locator(".mobile-locale")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Ways to Travel" })).toBeVisible();

  await page.goto("/experiences");
  await expect(page.getByRole("heading", { level: 1, name: "There is a journey for every kind of curiosity." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Choose what you want to experience." })).toBeVisible();

  await page.goto("/plan-a-trip");
  await expect(page.getByRole("heading", { level: 1, name: "Create a trip around you" })).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Destination ideas")).toBeVisible();
});


test("offers filters and expiry states are usable", async ({ page }) => {
  await page.goto("/offers");
  await expect(page.getByRole("heading", { level: 1, name: "Offers worth making time for." })).toBeVisible();
  const available = page.getByRole("button", { name: "Available now" });
  const ended = page.getByRole("button", { name: "Ended" });
  await available.click();
  await expect(available).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".offers-result-count")).toBeVisible();
  await ended.click();
  await expect(ended).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".offers-result-count")).toBeVisible();
  await page.getByRole("button", { name: "All offers" }).click();
  await expect(page.getByRole("button", { name: "All offers" })).toHaveAttribute("aria-pressed", "true");
});

test("referral partner interest can be previewed with consent", async ({ page }) => {
  await page.goto("/partners");
  await page.getByRole("button", { name: "Become a referral partner" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Let’s grow through good recommendations." })).toBeVisible();
  await dialog.getByLabel("Your name").fill("Demo Partner");
  await dialog.getByLabel("Email").fill("partner@example.com");
  await dialog.getByLabel("Phone / WhatsApp").fill("+919876543210");
  await dialog.getByLabel("I agree to be contacted about the referral partner program.").check();
  await dialog.getByRole("button", { name: "Save partner interest" }).click();
  await expect(dialog.getByRole("heading", { name: "Thank you for your interest." })).toBeVisible();
  await expect(dialog.getByText(/recorded in this temporary preview only/i)).toBeVisible();
  await dialog.getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: "Become a referral partner" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Let’s grow through good recommendations." })).toBeVisible();
  await expect(page.getByLabel("Your name")).toHaveValue("");
});


test("journey enquiry validates, reviews and clearly identifies the demo submission state", async ({ page }) => {
  await page.goto("/journey/kerala-backwater-and-hills");
  await page.getByRole("button", { name: "Enquire about this trip" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Start with the details." })).toBeVisible();
  await dialog.getByLabel("Your name").fill("Demo Traveller");
  await dialog.getByLabel("Email address").fill("traveller@example.com");
  await dialog.getByLabel("Phone / WhatsApp").fill("+919876543210");
  await dialog.getByLabel("I agree to be contacted about this travel enquiry.").check();
  await dialog.getByRole("button", { name: "Review enquiry" }).click();
  await expect(dialog.getByRole("heading", { name: "Review your enquiry." })).toBeVisible();
  await dialog.getByRole("button", { name: "Submit enquiry" }).click();
  await expect(dialog.getByText(/frontend demo/i)).toBeVisible();
  await expect(dialog.getByText(/have not been sent or stored/i)).toBeVisible();
});



test("public pages expose the official WhatsApp contact action", async ({ page }) => {
  await page.goto("/");
  const contact = page.locator(".global-whatsapp-contact");
  await expect(contact).toBeVisible();
  await expect(contact).toHaveAttribute("href", /^https:\/\/wa\.me\/919895210343/);
  await expect(page.locator(".footer-whatsapp")).toHaveAttribute("href", /^https:\/\/wa\.me\/919895210343/);
});




test("public navigation omits the removed Stories section", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Stories" })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Ways to Travel" })).toBeVisible();
});


test("retired journal and gallery URLs no longer expose story pages", async ({ page }) => {
  for (const path of ["/journal", "/gallery"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("main h1").first()).toBeVisible();
  }
});


test("PWA service worker registers and serves the cached app shell offline", async ({ page, context }) => {
  await page.goto("/");
  await expect.poll(async () => page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration("/");
    return Boolean(registration?.active);
  })).toBe(true);

  await expect.poll(async () => page.evaluate(async () => {
    const keys = await caches.keys();
    if (!keys.includes("happy-holidays-asia-shell-v2")) return false;
    const cache = await caches.open("happy-holidays-asia-shell-v2");
    return Boolean(await cache.match("/") && await cache.match("/offline.html"));
  })).toBe(true);

  // The first page registers the worker after load; reload once so this page is controlled.
  await page.reload();
  await expect.poll(async () => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await expect.poll(async () => page.evaluate(async () => {
    const cache = await caches.open("happy-holidays-asia-shell-v2");
    return Boolean(await cache.match("/") && await cache.match("/offline.html"));
  })).toBe(true);

  await context.setOffline(true);
  await page.goto("/offline.html", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1, name: "A little pause before the next journey." })).toBeVisible();
});


test("public SEO metadata stays descriptive and canonical while admin preview is noindex", async ({ page }) => {
  await page.goto("/destination/Kerala");
  await expect(page).toHaveTitle(/Kerala Travel Guide \| Happy Holidays Asia/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Discover Kerala/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Kerala Travel Guide/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/destination\/Kerala$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");

  await page.goto("/admin");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});
