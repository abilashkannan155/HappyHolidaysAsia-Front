import { expect, test } from "@playwright/test";

test("PWA manifest exposes an installable standalone travel app", async ({ page }) => {
  await page.goto("/");
  const manifest = await page.evaluate(async () => {
    const response = await fetch("/site.webmanifest");
    if (!response.ok) throw new Error("PWA manifest request failed: " + response.status);
    return response.json() as Promise<{
      name: string;
      short_name: string;
      start_url: string;
      scope: string;
      display: string;
      theme_color: string;
      background_color: string;
      icons: Array<{ src: string; sizes: string; type: string }>;
    }>;
  });

  expect(manifest.name).toBe("Happy Holidays Asia");
  expect(manifest.short_name).toBeTruthy();
  expect(manifest.start_url).toBe("/");
  expect(manifest.scope).toBe("/");
  expect(manifest.display).toBe("standalone");
  expect(manifest.theme_color).toBe("#153b5b");
  expect(manifest.background_color).toBe("#f8fafc");
  expect(manifest.icons.some(icon => icon.src === "/icon.svg" && icon.type === "image/svg+xml")).toBe(true);
});

test("production service worker caches the app shell for offline navigation", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    if (!("serviceWorker" in navigator)) throw new Error("Service workers are unavailable");
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((resolve, reject) => {
        const timeout = window.setTimeout(() => reject(new Error("Service worker did not control the page")), 5000);
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          window.clearTimeout(timeout);
          resolve();
        }, { once: true });
      });
    }
  });

  const shell = await page.evaluate(async () => {
    const keys = await caches.keys();
    const cacheName = keys.find(key => key === "happy-holidays-asia-shell-v2");
    if (!cacheName) return { cacheName: null, root: false, manifest: false, offline: false };
    const cache = await caches.open(cacheName);
    return {
      cacheName,
      root: Boolean(await cache.match("/")),
      manifest: Boolean(await cache.match("/site.webmanifest")),
      offline: Boolean(await cache.match("/offline.html")),
    };
  });

  expect(shell).toEqual({
    cacheName: "happy-holidays-asia-shell-v2",
    root: true,
    manifest: true,
    offline: true,
  });

  await context.setOffline(true);
  const offlineResponse = await page.goto("/journeys", { waitUntil: "domcontentloaded" });
  expect(offlineResponse, "navigation should resolve from the cached application shell").not.toBeNull();
  expect(offlineResponse?.ok(), "cached application shell should return a successful response").toBe(true);
  await expect(page.locator("#root")).toBeAttached();
  await expect(page.locator("#root")).not.toBeEmpty();
  await expect(page.locator('script[type="module"][src="/src/main.tsx"]')).toHaveCount(0);
  await expect(page.locator('script[type="module"][src^="/assets/"]')).toHaveCount(1);
  await context.setOffline(false);
});
