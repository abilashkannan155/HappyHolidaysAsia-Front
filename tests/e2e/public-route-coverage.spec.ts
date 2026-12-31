import { expect, test } from "@playwright/test";
import { resolveRoute, pathForView, pathForTour } from "../../src/routing";


const routes = [
  "/", "/journeys", "/journeys?destination=Kerala", "/destinations",
  "/destination/Kerala", "/destination/Bali", "/destination/Japan", "/destination/Nepal",
  "/experience/Cultural%20journeys", "/experiences", "/trip-planner", "/holiday-matchmaker",
  "/plan-a-trip", "/fit", "/college-trips", "/school-tours", "/pilgrimage",
  "/group-trips", "/bike-tours", "/offers",
  "/account", "/partner/sign-in", "/partners", "/portal", "/about", "/contact", "/this-page-does-not-exist",
  "/corporate-travel", "/educational-travel", "/privacy", "/terms", "/admin",
];

for (const path of routes) {
  test(path + " renders a usable page on direct navigation", async ({ page }) => {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const main = page.locator("main").first();
    await expect(main).toBeVisible();
    await expect(main.locator("h1").first()).toBeVisible();
    const text = await main.innerText();
    expect(text.trim().length, path + " should render meaningful page content").toBeGreaterThan(40);
  });
}


test("static route mappings resolve and generate their canonical paths", () => {
  const cases: [string, string, string][] = [
    ["/", "home", "/"],
    ["/admin", "admin", "/admin"],
    ["/journeys", "tours", "/journeys"],
    ["/destinations", "destinations", "/destinations"],
    ["/trip-planner", "trip-planner", "/trip-planner"],
    ["/holiday-matchmaker", "matchmaker", "/holiday-matchmaker"],
    ["/experiences", "categories", "/experiences"],
    ["/plan-a-trip", "custom", "/plan-a-trip"],
    ["/fit", "fit-request", "/fit"],
    ["/college-trips", "college-request", "/college-trips"],
    ["/school-tours", "school-request", "/school-tours"],
    ["/pilgrimage", "pilgrimage-request", "/pilgrimage"],
    ["/group-trips", "strangers-request", "/group-trips"],
    ["/bike-tours", "bike-request", "/bike-tours"],
    ["/offers", "offers", "/offers"],
    ["/account", "customer-login", "/account"],
    ["/partner/sign-in", "partner-login", "/partner/sign-in"],
    ["/partners", "partner", "/partners"],
    ["/portal", "portal", "/portal"],
    ["/about", "about", "/about"],
    ["/contact", "contact", "/contact"],
    ["/corporate-travel", "corporate", "/corporate-travel"],
    ["/educational-travel", "education", "/educational-travel"],
    ["/privacy", "privacy", "/privacy"],
    ["/terms", "terms", "/terms"],
  ];

  for (const [path, view, canonicalPath] of cases) {
    expect(resolveRoute(path).view, path).toBe(view);
    expect(pathForView(view), view).toBe(canonicalPath);
  }
});

test("dynamic route segments round-trip reserved and Unicode characters", () => {
  const destination = "Hoi An / Hội An & more";
  const category = "Culture & heritage / food";
  const slug = "kerala-family escape";

  expect(resolveRoute(pathForView("destination:" + destination)).view).toBe("destination:" + destination);
  expect(resolveRoute(pathForView("category:" + category)).view).toBe("category:" + category);
  expect(resolveRoute(pathForTour(slug)).tourSlug).toBe(slug);
});

test("journey search and malformed encoded route segments remain safe", () => {
  expect(resolveRoute("/journeys", "?destination=Kerala%20%26%20Goa").view).toBe("tours:Kerala & Goa");
  expect(resolveRoute("/journey/%E0%A4%A").tourSlug).toBe("%E0%A4%A");
  expect(resolveRoute("/destination/%E0%A4%A").view).toBe("destination:%E0%A4%A");
  expect(resolveRoute("/unknown-route").view).toBe("not-found");
});

test("unknown public URLs show a useful non-indexable 404 page", async ({ page }) => {
  await page.goto("/this-page-does-not-exist");
  await expect(page.getByRole("heading", { level: 1, name: "This journey doesn't exist." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Back to homepage" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Explore journeys" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  await page.getByRole("button", { name: "Explore journeys" }).click();
  await expect(page).toHaveURL(/\/journeys$/);
});
