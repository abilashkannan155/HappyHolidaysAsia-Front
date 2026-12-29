import { expect, test } from "@playwright/test";

test("homepage world map filters destinations and searches by country", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("heading", { name: "Where will the map take you?" });
  await section.scrollIntoViewIfNeeded();

  const map = page.locator(".world-map-canvas");
  await expect(map).toBeVisible();
  await expect(map.locator(".leaflet-marker-icon")).toHaveCount(4);

  const regionFilters = page.getByRole("group", { name: "Filter destinations by region" });
  await regionFilters.getByRole("button", { name: "Europe", exact: true }).click();
  await expect(page.getByText("No mapped destinations found")).toBeVisible();

  await regionFilters.getByRole("button", { name: "Asia", exact: true }).click();
  await expect(map.locator(".leaflet-marker-icon")).toHaveCount(4);

  const search = page.getByRole("searchbox", { name: "Search map destinations" });
  await search.fill("Japan");
  await expect(map.locator(".leaflet-marker-icon")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Japan" })).toBeVisible();
});

test("journey route map shows geographic stops and selectable itinerary points", async ({ page }) => {
  await page.goto("/journey/kerala-backwater-and-hills");
  const map = page.locator(".detail-route-map");
  await expect(map).toBeVisible();
  await expect(map.locator(".leaflet-marker-icon")).toHaveCount(3);

  const munnar = page.getByRole("button", { name: /Munnar/ });
  await expect(munnar).toBeVisible();
  await munnar.click();
  await expect(munnar).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".detail-route-selected")).toContainText("Munnar");
  await expect(page.locator(".detail-route-disclaimer").last()).toContainText("actual transport paths");
});
