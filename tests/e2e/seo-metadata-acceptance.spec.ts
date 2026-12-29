import { expect, test } from "@playwright/test";

const publicPages = [
  { path: "/", title: /Happy Holidays Asia/i, canonical: "/" },
  { path: "/journeys", title: /Explore Journeys/i, canonical: "/journeys" },
  { path: "/destinations", title: /Explore Destinations/i, canonical: "/destinations" },
  { path: "/destination/Kerala", title: /Kerala Travel Guide/i, canonical: "/destination/Kerala" },
  { path: "/experience/Cultural%20journeys", title: /Cultural journeys Travel Experiences/i, canonical: "/experience/Cultural%20journeys" },
  { path: "/offers", title: /Travel Offers/i, canonical: "/offers" },
  { path: "/partners", title: /Travel Referral Partners/i, canonical: "/partners" },
  { path: "/contact", title: /Contact Happy Holidays Asia/i, canonical: "/contact" },
];

for (const route of publicPages) {
  test(route.path + " publishes route-specific search and social metadata", async ({ page }) => {
    await page.goto(route.path, { waitUntil: "domcontentloaded" });
    await expect.poll(() => page.title()).toMatch(route.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S.{40,}/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", route.title);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", /\S.{40,}/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:\/\/.+w=1200/);
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /travellers/i);
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", /^https:\/\/.+w=1200/);
    await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute("content", /travellers/i);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(route.canonical.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"));
    await expect(page.locator('html')).toHaveAttribute("lang", "en");
    await expect(page.locator('html')).toHaveAttribute("dir", "ltr");
  });
}

test("admin preview is excluded from search indexing", async ({ page }) => {
  await page.goto("/admin", { waitUntil: "domcontentloaded" });
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/admin$/);
});


test("robots.txt permits public discovery and excludes demo-only account routes", async ({ page }) => {
  await page.goto("/");
  const response = await page.request.get("/robots.txt");
  expect(response.ok()).toBe(true);
  const directives = await response.text();
  expect(directives).toContain("User-agent: *");
  expect(directives).toContain("Allow: /");
  expect(directives).toContain("Disallow: /admin");
  expect(directives).toContain("Disallow: /account");
  expect(directives).toContain("Disallow: /partner/sign-in");
  expect(directives).toContain("Disallow: /portal");
  expect(directives).not.toContain("Disallow: /partners");
});
