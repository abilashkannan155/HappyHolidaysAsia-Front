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

test("public homepage renders the published CMS hero content and colour palette", async ({ page }) => {
  await page.route("**/api/public/content/home", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      schemaVersion: 1,
      sections: [{
        id: "hero",
        type: "hero",
        visible: true,
        order: 10,
        content: {
          title: "Discover the extraordinary",
          accent: "in every journey.",
          kicker: "TRAVEL BEYOND THE EXPECTED",
          season: "A NEW WAY TO EXPLORE",
          description: "Thoughtful journeys, made around you.",
          cta: "Explore journeys",
          stampTop: "GO FURTHER",
          stampNumber: "2027",
          stampBottom: "TRAVEL · DISCOVER · CONNECT",
          imageUrl: ""
        },
        layout: { width: "full", alignment: "left" },
        style: { overlayColor: "#24172f", accentColor: "#ff806b", buttonColor: "#245f98" },
        responsive: {}
      }]
    })
  }));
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


test("public homepage renders visible CMS sections in configured order and omits hidden sections", async ({ page }) => {
  await page.route("**/api/public/content/home", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      schemaVersion: 1,
      sections: [
        { id: "hero", type: "hero", visible: true, order: 10, content: { title: "CMS hero" }, layout: { width: "full" }, style: {}, responsive: {} },
        { id: "second-feature", type: "richContent", visible: true, order: 30, content: { eyebrow: "SECOND", heading: "Second CMS feature", body: "Rendered from the published document." }, layout: { width: "contained" }, style: {}, responsive: {} },
        { id: "hidden-feature", type: "richContent", visible: false, order: 20, content: { heading: "This must stay hidden" }, layout: {}, style: {}, responsive: {} },
        { id: "first-feature", type: "richContent", visible: true, order: 20, content: { heading: "First CMS feature", imageUrl: "https://example.com/feature.jpg", imageAlt: "Feature image", ctaLabel: "Browse journeys", ctaView: "tours" }, layout: { width: "full" }, style: { backgroundColor: "#f3f6fa", accentColor: "#245f98" }, responsive: {} }
      ]
    })
  }));
  await page.goto("/");
  const sections = page.locator("[data-cms-section]");
  await expect(sections).toHaveCount(2);
  await expect(sections.nth(0)).toHaveAttribute("data-cms-section", "first-feature");
  await expect(sections.nth(1)).toHaveAttribute("data-cms-section", "second-feature");
  await expect(page.getByRole("heading", { name: "This must stay hidden" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "First CMS feature" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Browse journeys", exact: true })).toBeVisible();
});


test("homepage CMS quick fields update persistent section configuration", async ({ page }) => {
  let savedDocument: Record<string, unknown> | null = null;
  await page.route("**/api/admin/homepage/draft", async route => {
    if (route.request().method() === "GET") {
      return route.fulfill({
        status: 200,
        headers: { ETag: '"1"' },
        contentType: "application/json",
        body: JSON.stringify({ schemaVersion: 1, settings: {}, sections: [] })
      });
    }
    savedDocument = route.request().postDataJSON() as Record<string, unknown>;
    return route.fulfill({
      status: 200,
      headers: { ETag: '"2"' },
      contentType: "application/json",
      body: JSON.stringify(savedDocument)
    });
  });
  await page.route("**/api/admin/homepage/revisions", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({ items: [] })
  }));
  await page.goto("/admin");
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Homepage builder" }).click();
  await page.getByLabel("CMS editor access token").fill("test-editor-token");
  await page.getByRole("button", { name: "Load database draft" }).click();
  await expect(page.getByText("No database draft loaded")).toHaveCount(0);
  await page.getByRole("button", { name: "Add section", exact: true }).first().click();
  const newSection = page.locator(".admin-cms-section-editor").last();
  await newSection.locator("select").selectOption("journeyPathways");
  await newSection.getByRole("button", { name: "Add pathway card" }).click({ force: true });
  await newSection.locator('input[aria-label$=" card 1 title"]').fill("Small group departures");
  await page.getByLabel("Section heading").fill("A new curated journey");
  await page.getByLabel("Section description").fill("Created with the visual section editor.");
  await page.getByRole("button", { name: "Save database draft" }).click();
  await expect.poll(() => savedDocument).not.toBeNull();
  const sections = savedDocument?.sections as Array<Record<string, unknown>>;
  const created = sections.find(item => item.id !== "hero" && item.id !== "destination-ticker");
  expect(created?.type).toBe("journeyPathways");
  expect((created?.content as Record<string, unknown>).heading).toBe("A new curated journey");
  expect(((created?.content as Record<string, unknown>).items as Array<Record<string, unknown>>)[0].title).toBe("Small group departures");
  expect((created?.content as Record<string, unknown>).body).toBe("Created with the visual section editor.");
});


test("public homepage renders journey pathways from the published CMS document", async ({ page }) => {
  await page.route("**/api/public/content/home", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      schemaVersion: 1,
      sections: [
        { id: "hero", type: "hero", visible: true, order: 10, content: { title: "CMS hero", accent: "CMS journeys" }, layout: {}, style: {}, responsive: {} },
        { id: "destination-ticker", type: "destinationTicker", visible: true, order: 20, content: { title: "CMS ticker" }, layout: {}, style: {}, responsive: {} },
        {
          id: "journey-pathways",
          type: "journeyPathways",
          visible: true,
          order: 30,
          content: {
            eyebrow: "START SOMEWHERE NEW",
            heading: "Choose your kind of journey.",
            body: "A CMS-managed introduction.",
            ctaLabel: "See all journey styles",
            ctaView: "categories",
            items: [
              { id: "group", title: "Small group journeys", description: "Shared discoveries.", imageUrl: "https://example.com/group.jpg", imageAlt: "Group travel", eyebrow: "GO TOGETHER", number: "01", ctaLabel: "Explore departures", ctaView: "tours" },
              { id: "tailor-made", title: "Tailor-made escapes", description: "Your pace, your interests.", imageUrl: "https://example.com/custom.jpg", imageAlt: "Tailor-made travel", eyebrow: "MAKE IT YOURS", number: "02", ctaLabel: "Design your journey", ctaView: "custom" }
            ]
          },
          layout: { width: "full" },
          style: {},
          responsive: {}
        }
      ]
    })
  }));
  await page.goto("/");
  const pathways = page.locator('[data-cms-section="journey-pathways"]');
  await expect(pathways).toBeVisible();
  await expect(pathways.getByRole("heading", { name: "Choose your kind of journey." })).toBeVisible();
  await expect(pathways.getByText("Small group journeys", { exact: true })).toBeVisible();
  await expect(pathways.getByText("Tailor-made escapes", { exact: true })).toBeVisible();
  await expect(page.getByText("Travel your way.", { exact: false })).toHaveCount(0);
  await pathways.getByRole("button", { name: /Design your journey/i }).click();
});


test("public homepage renders the destination explorer from CMS content", async ({ page }) => {
  await page.route("**/api/public/content/home", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      schemaVersion: 1,
      sections: [
        { id: "hero", type: "hero", visible: true, order: 10, content: { title: "CMS hero" }, layout: {}, style: {}, responsive: {} },
        { id: "destination-ticker", type: "destinationTicker", visible: true, order: 20, content: { title: "CMS ticker" }, layout: {}, style: {}, responsive: {} },
        {
          id: "destination-explorer",
          type: "destinationExplorer",
          visible: true,
          order: 30,
          content: {
            eyebrow: "EXPLORE THE WORLD",
            heading: "Choose your next destination.",
            body: "Destination discovery managed from the CMS.",
            items: [
              { id: "japan", name: "Japan", country: "Japan", count: 12, imageUrl: "https://example.com/japan.jpg", note: "Culture, design and food." },
              { id: "italy", name: "Italy", country: "Italy", count: 8, imageUrl: "https://example.com/italy.jpg", note: "Coastal villages and timeless cities." }
            ]
          },
          layout: { width: "full" },
          style: {},
          responsive: {}
        }
      ]
    })
  }));
  await page.goto("/");
  const explorer = page.locator('[data-cms-section="destination-explorer"]');
  await expect(explorer).toBeVisible();
  await expect(explorer.getByRole("heading", { name: "Choose your next destination." })).toBeVisible();
  await expect(explorer.getByText("Japan", { exact: true }).first()).toBeVisible();
  await expect(explorer.getByText("Italy", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Where will the map take you?" })).toHaveCount(0);
});


test("homepage CMS builder edits and persists destination explorer entries", async ({ page }) => {
  let savedDocument: Record<string, unknown> | null = null;
  await page.route("**/api/admin/homepage/draft", async route => {
    if (route.request().method() === "GET") {
      return route.fulfill({ status: 200, headers: { ETag: '"1"' }, contentType: "application/json", body: JSON.stringify({ schemaVersion: 1, settings: {}, sections: [] }) });
    }
    savedDocument = route.request().postDataJSON() as Record<string, unknown>;
    return route.fulfill({ status: 200, headers: { ETag: '"2"' }, contentType: "application/json", body: JSON.stringify(savedDocument) });
  });
  await page.route("**/api/admin/homepage/revisions", route => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ items: [] }) }));
  await page.goto("/admin");
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Homepage builder" }).click();
  await page.getByLabel("CMS editor access token").fill("test-editor-token");
  await page.getByRole("button", { name: "Load database draft" }).click();
  await page.getByRole("button", { name: "Add section", exact: true }).first().click();
  const newSection = page.locator(".admin-cms-section-editor").last();
  await newSection.locator("select").selectOption("destinationExplorer");
  await newSection.getByRole("button", { name: "Add destination" }).click({ force: true });
  await newSection.locator('input[aria-label$=" destination 1 name"]').fill("Kyoto");
  await newSection.locator('input[aria-label$=" destination 1 country"]').fill("Japan");
  await newSection.locator('input[aria-label$=" destination 1 count"]').fill("14");
  await page.getByLabel("Section heading").fill("Explore Japan and beyond");
  await page.getByRole("button", { name: "Save database draft" }).click();
  await expect.poll(() => savedDocument).not.toBeNull();
  const sections = savedDocument?.sections as Array<Record<string, unknown>>;
  const created = sections.find(item => item.type === "destinationExplorer");
  expect(created).toBeTruthy();
  expect((created?.content as Record<string, unknown>).heading).toBe("Explore Japan and beyond");
  const destination = ((created?.content as Record<string, unknown>).items as Array<Record<string, unknown>>)[0];
  expect(destination.name).toBe("Kyoto");
  expect(destination.country).toBe("Japan");
  expect(Number(destination.count)).toBe(14);
});


test("public homepage renders category cards from the published CMS document", async ({ page }) => {
  await page.route("**/api/public/content/home", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      schemaVersion: 1,
      sections: [
        { id: "hero", type: "hero", visible: true, order: 10, content: { title: "CMS hero" }, layout: {}, style: {}, responsive: {} },
        { id: "destination-ticker", type: "destinationTicker", visible: true, order: 20, content: { title: "CMS ticker" }, layout: {}, style: {}, responsive: {} },
        {
          id: "homepage-categories",
          type: "categoryGrid",
          visible: true,
          order: 40,
          content: {
            eyebrow: "TRAVEL YOUR WAY",
            heading: "Choose the journey that feels right.",
            body: "Category content comes from the published CMS.",
            items: [
              { id: "family", name: "Family holidays", description: "Time together, thoughtfully planned.", imageUrl: "https://example.com/family.jpg", imageAlt: "Family holiday" },
              { id: "adventure", name: "Adventure journeys", description: "A little further, a little bolder.", imageUrl: "https://example.com/adventure.jpg", imageAlt: "Adventure journey" }
            ]
          },
          layout: { width: "full" },
          style: {},
          responsive: {}
        }
      ]
    })
  }));
  await page.goto("/");
  const categories = page.locator('[data-cms-section="homepage-categories"]');
  await expect(categories).toBeVisible();
  await expect(categories.getByRole("heading", { name: "Choose the journey that feels right." })).toBeVisible();
  await expect(categories.getByText("Family holidays", { exact: true })).toBeVisible();
  await expect(categories.getByText("Adventure journeys", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Made for the way you travel" })).toHaveCount(0);
});

test("public homepage renders featured tours from the published CMS document", async ({ page }) => {
  await page.route("**/api/public/content/home", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      schemaVersion: 1,
      sections: [
        { id: "hero", type: "hero", visible: true, order: 10, content: { title: "CMS hero" }, layout: {}, style: {}, responsive: {} },
        { id: "destination-ticker", type: "destinationTicker", visible: true, order: 20, content: {}, layout: {}, style: {}, responsive: {} },
        {
          id: "featured-journeys", type: "featuredTours", visible: true, order: 30,
          content: {
            eyebrow: "EDITOR'S PICKS", heading: "Journeys selected for you.", body: "A CMS-controlled tour carousel.",
            items: [{
              id: "cms-kyoto", slug: "kyoto-discovery", title: "Kyoto discovery journey", location: "Kyoto", country: "Japan",
              category: "Holiday packages", duration: "6 days", price: 82500, rating: 4.8, reviewCount: 24,
              imageUrl: "https://example.com/kyoto.jpg", imageAlt: "Kyoto streets",
              summary: "A thoughtful introduction to Kyoto.", highlights: ["Temples"], itinerary: [{ day: "Day 1", title: "Arrive", detail: "Explore" }], includes: ["Stay"]
            }]
          }, layout: { width: "full" }, style: {}, responsive: {}
        }
      ]
    })
  }));
  await page.goto("/");
  const section = page.locator('[data-cms-section="featured-journeys"]');
  await expect(section).toBeVisible();
  await expect(section.getByRole("heading", { name: "Journeys selected for you." })).toBeVisible();
  await expect(section.getByText("Kyoto discovery journey", { exact: false }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Journeys worth coming back to." })).toHaveCount(0);
});

test("public homepage renders promotion presentation and pricing from CMS content", async ({ page }) => {
  await page.route("**/api/public/content/home", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      schemaVersion: 1,
      sections: [
        { id: "hero", type: "hero", visible: true, order: 10, content: { title: "CMS hero" }, layout: {}, style: {}, responsive: {} },
        { id: "destination-ticker", type: "destinationTicker", visible: true, order: 20, content: {}, layout: {}, style: {}, responsive: {} },
        {
          id: "seasonal-promotion", type: "promotion", visible: true, order: 30,
          content: {
            eyebrow: "A PRIVATE SEASONAL OFFER", heading: "Make room for a little wonder.",
            body: "A CMS-managed offer with transparent pricing.", imageUrl: "https://example.com/offer.jpg",
            imageAlt: "Mountain escape", offerLabel: "Himalayan escape", price: 45900, oldPrice: 52900,
            currency: "INR", priceNote: "per traveller", ctaLabel: "Explore this offer", ctaView: "offers"
          }, layout: { width: "full" }, style: { backgroundColor: "#f5f7fa", textColor: "#172b42" }, responsive: {}
        }
      ]
    })
  }));
  await page.goto("/");
  const section = page.locator('[data-cms-section="seasonal-promotion"]');
  await expect(section).toBeVisible();
  await expect(section.getByRole("heading", { name: "Make room for a little wonder." })).toBeVisible();
  await expect(section.getByText("Himalayan escape")).toBeVisible();
  await expect(section.getByRole("button", { name: "Explore this offer" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Some journeys are too good to leave for later." })).toHaveCount(0);
});

test("homepage CMS builder saves promotion copy and offer pricing", async ({ page }) => {
  let savedDocument: Record<string, unknown> | null = null;
  await page.route("**/api/admin/homepage/draft", async route => {
    if (route.request().method() === "GET") return route.fulfill({
      status: 200, headers: { ETag: '"1"' }, contentType: "application/json",
      body: JSON.stringify({ schemaVersion: 1, settings: {}, sections: [] })
    });
    savedDocument = route.request().postDataJSON() as Record<string, unknown>;
    return route.fulfill({ status: 200, headers: { ETag: '"2"' }, contentType: "application/json", body: JSON.stringify(savedDocument) });
  });
  await page.route("**/api/admin/homepage/revisions", route => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ items: [] }) }));
  await page.goto("/admin");
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Homepage builder" }).click();
  await page.getByLabel("CMS editor access token").fill("test-editor-token");
  await page.getByRole("button", { name: "Load database draft" }).click();
  await page.getByRole("button", { name: "Add section", exact: true }).first().click();
  const editor = page.locator(".admin-cms-section-editor").last();
  await editor.locator("select").selectOption("promotion");
  await page.getByLabel("Section heading").last().fill("A better way to get away.");
  await page.getByLabel(/promotion price$/).fill("45900");
  await page.getByLabel(/promotion oldPrice$/).fill("52900");
  await page.getByRole("button", { name: "Save database draft" }).click();
  await expect.poll(() => savedDocument).not.toBeNull();
  const sections = savedDocument?.sections as Array<Record<string, unknown>>;
  const promotion = sections.find(section => section.type === "promotion");
  expect((promotion?.content as Record<string, unknown>).heading).toBe("A better way to get away.");
  expect((promotion?.content as Record<string, unknown>).price).toBe(45900);
  expect((promotion?.content as Record<string, unknown>).oldPrice).toBe(52900);
});


test("public homepage renders travel promises from the published CMS document", async ({ page }) => {
  await page.route("**/api/public/content/home", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({
      schemaVersion: 1,
      sections: [
        { id: "hero", type: "hero", visible: true, order: 10, content: { title: "CMS hero" }, layout: {}, style: {}, responsive: {} },
        { id: "destination-ticker", type: "destinationTicker", visible: true, order: 20, content: { title: "CMS ticker" }, layout: {}, style: {}, responsive: {} },
        { id: "travel-promises", type: "promiseList", visible: true, order: 70,
          content: { eyebrow: "THE GOOD TRAVEL PROMISE", heading: "Care in every detail", body: "Thoughtful from start to finish.", items: [
            { id: "people", icon: "heart", title: "People before itineraries", description: "Real conversations shape each journey." },
            { id: "details", icon: "shield", title: "Details taken care of", description: "Clear information and reliable support." }
          ] }, layout: { width: "full" }, style: {}, responsive: {} }
      ]
    })
  }));
  await page.goto("/");
  const section = page.locator('[data-cms-section="travel-promises"]');
  await expect(section).toBeVisible();
  await expect(section.getByRole("heading", { name: "Care in every detail" })).toBeVisible();
  await expect(section.getByText("People before itineraries")).toBeVisible();
  await expect(section.getByText("Details taken care of")).toBeVisible();
  await expect(page.getByText("Room for the unexpected")).toHaveCount(0);
});

test("homepage CMS builder edits and persists travel promise items", async ({ page }) => {
  let savedDocument: Record<string, unknown> | null = null;
  await page.route("**/api/admin/homepage/draft", async route => {
    if (route.request().method() === "GET") return route.fulfill({
      status: 200, headers: { ETag: '"1"' }, contentType: "application/json",
      body: JSON.stringify({ schemaVersion: 1, settings: {}, sections: [] })
    });
    savedDocument = route.request().postDataJSON() as Record<string, unknown>;
    return route.fulfill({ status: 200, headers: { ETag: '"2"' }, contentType: "application/json", body: JSON.stringify(savedDocument) });
  });
  await page.route("**/api/admin/homepage/revisions", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({ items: [] })
  }));
  await page.goto("/admin");
  await page.locator(".admin-sidebar-v2 nav").getByRole("button", { name: "Homepage builder" }).click();
  await page.getByLabel("CMS editor access token").fill("test-editor-token");
  await page.getByRole("button", { name: "Load database draft" }).click();
  await page.getByRole("button", { name: "Add section", exact: true }).first().click();
  const newSection = page.locator(".admin-cms-section-editor").last();
  await newSection.locator("select").selectOption("promiseList");
  await newSection.getByRole("button", { name: "Add promise" }).click();
  await newSection.locator('input[aria-label$=" promise 1 title"]').fill("Thoughtful local expertise");
  await newSection.locator('select[aria-label$=" promise 1 icon"]').selectOption("globe");
  await newSection.locator('textarea[aria-label$=" promise 1 description"]').fill("Local knowledge makes every detail matter.");
  await page.getByRole("button", { name: "Save database draft" }).click();
  await expect.poll(() => savedDocument).not.toBeNull();
  const sections = savedDocument?.sections as Array<Record<string, unknown>>;
  const created = sections.find(item => item.type === "promiseList");
  expect(created).toBeTruthy();
  const item = ((created?.content as Record<string, unknown>).items as Array<Record<string, unknown>>)[0];
  expect(item.title).toBe("Thoughtful local expertise");
  expect(item.icon).toBe("globe");
  expect(item.description).toBe("Local knowledge makes every detail matter.");
});


test("public homepage renders partner referral banner from CMS content", async ({ page }) => {
  await page.route("**/api/public/content/home", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({
      schemaVersion: 1,
      sections: [
        { id: "hero", type: "hero", visible: true, order: 10, content: { title: "CMS hero" }, layout: {}, style: {}, responsive: {} },
        { id: "destination-ticker", type: "destinationTicker", visible: true, order: 20, content: {}, layout: {}, style: {}, responsive: {} },
        { id: "partner-banner", type: "partnerBanner", visible: true, order: 80,
          content: { eyebrow: "SHARE THE JOY", heading: "Travel is better shared", body: "Recommend a journey and earn a reward after an eligible booking.", imageUrl: "https://example.com/partner.jpg", imageAlt: "Friends travelling together", ctaLabel: "Explore partner program", ctaView: "partner", items: [
            { id: "no-fee", label: "No joining fee" }, { id: "clear-rules", label: "Clear reward rules" }
          ] }, layout: { width: "full" }, style: {}, responsive: {} }
      ]
    })
  }));
  await page.goto("/");
  const section = page.locator('[data-cms-section="partner-banner"]');
  await expect(section).toBeVisible();
  await expect(section.getByRole("heading", { name: "Travel is better shared" })).toBeVisible();
  await expect(section.getByText("No joining fee")).toBeVisible();
  await expect(section.getByRole("button", { name: "Explore partner program" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Know someone planning a holiday?" })).toHaveCount(0);
});


test("public homepage renders newsletter copy and form labels from CMS", async ({ page }) => {
  await page.route("**/api/public/content/home", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({
      schemaVersion: 1,
      sections: [
        { id: "hero", type: "hero", visible: true, order: 10, content: {}, layout: {}, style: {}, responsive: {} },
        { id: "destination-ticker", type: "destinationTicker", visible: true, order: 20, content: {}, layout: {}, style: {}, responsive: {} },
        { id: "newsletter", type: "newsletter", visible: true, order: 90,
          content: { eyebrow: "TRAVEL NOTES", heading: "A little inspiration, occasionally.", body: "Ideas and new journeys, without the noise.", inputLabel: "Email for travel notes", inputPlaceholder: "name@example.com", ctaLabel: "Send me inspiration", note: "Subscription service setup pending." },
          layout: { width: "full" }, style: {}, responsive: {} }
      ]
    })
  }));
  await page.goto("/");
  const section = page.locator('[data-cms-section="newsletter"]');
  await expect(section).toBeVisible();
  await expect(section.getByRole("heading", { name: "A little inspiration, occasionally." })).toBeVisible();
  await expect(section.getByLabel("Email for travel notes")).toHaveAttribute("placeholder", "name@example.com");
  await expect(section.getByRole("button", { name: "Send me inspiration" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Notes from somewhere" })).toHaveCount(0);
});
