import { expect, test } from "@playwright/test";

test("public language selection persists and applies RTL for Arabic", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const language = page.getByRole("combobox", { name: "Language" });
  await expect(language).toBeVisible();

  await language.selectOption("ml");
  await expect(page.locator("html")).toHaveAttribute("lang", "ml");
  await expect(page.getByRole("navigation", { name: "പ്രധാന നാവിഗേഷൻ" })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ml");
  await expect(page.getByRole("combobox", { name: "ഭാഷ" })).toHaveValue("ml");

  await page.getByRole("combobox", { name: "ഭാഷ" }).selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("navigation", { name: "التنقل الرئيسي" })).toBeVisible();

  await page.getByRole("combobox", { name: "اللغة" }).selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});
