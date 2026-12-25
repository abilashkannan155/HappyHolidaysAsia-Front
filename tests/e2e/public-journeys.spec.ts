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

test("destination guide uses validated CMS editorial content when the API responds", async ({ page }) => {
  await page.route("**/api/public/destinations/Kerala/guide", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      data: {
        name: "Kerala",
        lead: "A CMS-managed Kerala overview for the destination guide acceptance test.",
        culture: "Editorial culture notes supplied by the destination content manager.",
        food: "Editorial food notes supplied by the destination content manager.",
        heritage: "Editorial heritage notes supplied by the destination content manager.",
        stay: "Editorial stay notes supplied by the destination content manager.",
        gallery: [{ url: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85", alt: "CMS-managed Kerala gallery" }],
        history: "CMS-managed destination history for acceptance testing.",
        tips: ["CMS-managed local travel tip."],
        seasons: [{ label: "Seasonal note", period: "Editor-reviewed period", detail: "Editor-reviewed seasonal planning note." }],
        essentials: [{ label: "Local essentials", value: "Editor-reviewed destination essential." }]
      }
    })
  }));
  await page.goto("/destination/Kerala");
  await expect(page.getByTestId("destination-guide-source")).toHaveText("CMS EDITORIAL");
  await expect(page.getByText("A CMS-managed Kerala overview for the destination guide acceptance test.")).toBeVisible();
  await expect(page.getByRole("img", { name: "CMS-managed Kerala gallery" })).toBeVisible();
  await expect(page.getByText("CMS-managed local travel tip.")).toBeVisible();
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


test("header footer and Disha follow Malayalam and Arabic locale changes", async ({ page }) => {
  await page.goto("/");
  const locale = page.locator(".locale-select select");
  await locale.selectOption("ml");
  await expect(page.locator("html")).toHaveAttribute("lang", "ml");
  await expect(page.locator(".site-header .main-nav").getByRole("button", { name: "യാത്രാ രീതികൾ" })).toBeVisible();
  await expect(page.locator(".footer")).toContainText("ഞങ്ങളോടൊപ്പം യാത്ര ചെയ്യൂ");
  await page.getByRole("button", { name: /ദിഷ AI-യോട് ചോദിക്കൂ/i }).click();
  await expect(page.locator(".disha-messages")).toContainText("നമസ്കാരം");

  await locale.selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".site-header .main-nav").getByRole("button", { name: "طرق السفر" })).toBeVisible();
  await expect(page.locator(".disha-messages")).toContainText("مرحباً");

  await locale.selectOption("hi");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator(".site-header .main-nav").getByRole("button", { name: "यात्रा के तरीके" })).toBeVisible();
  await expect(page.locator(".disha-messages")).toContainText("नमस्ते");
});


test("trip planner fields and itinerary preview follow the selected locale", async ({ page }) => {
  await page.goto("/trip-planner");
  const locale = page.locator(".locale-select select");
  await locale.selectOption("ml");
  await expect(page.getByRole("heading", { level: 1, name: "നിങ്ങളുടെ വേഗത്തിന് അനുയോജ്യമായ യാത്ര ഒരുക്കൂ." })).toBeVisible();
  await expect(page.getByLabel("ലക്ഷ്യസ്ഥലം")).toBeVisible();
  await expect(page.getByRole("button", { name: "സ്റ്റോപ്പ് ചേർക്കൂ" })).toBeVisible();
  await expect(page.getByText("നിങ്ങളുടെ യാത്രയുടെ പ്രിവ്യൂ")).toBeVisible();

  await locale.selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1, name: "صمّم رحلة تسير على إيقاعك." })).toBeVisible();
  await expect(page.getByLabel("الوجهة")).toBeVisible();
  await expect(page.getByRole("button", { name: "أضف محطة" })).toBeVisible();
});


test("journey discovery filters and comparison labels follow the selected locale", async ({ page }) => {
  await page.goto("/journeys");
  const locale = page.locator(".locale-select select");
  await locale.selectOption("ml");
  await expect(page.getByRole("heading", { level: 1, name: "നിങ്ങളുടെ അടുത്ത യാത്ര കണ്ടെത്തൂ." })).toBeVisible();
  await expect(page.getByLabel("യാത്രികരുടെ തരം")).toBeVisible();
  await expect(page.getByLabel("യാത്രാ കാലയളവ്")).toBeVisible();
  await expect(page.getByPlaceholder("സ്ഥലങ്ങൾ, അനുഭവങ്ങൾ അല്ലെങ്കിൽ യാത്രകൾ തിരയൂ…")).toBeVisible();

  await locale.selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1, name: "اكتشف رحلتك القادمة." })).toBeVisible();
  await expect(page.getByLabel("نوع المسافر")).toBeVisible();
  await expect(page.getByPlaceholder("ابحث عن وجهات أو تجارب أو رحلات…")).toBeVisible();
});

test("journey detail navigation and FAQs follow the selected locale", async ({ page }) => {
  await page.goto("/journey/kerala-backwater-and-hills");
  const locale = page.locator(".locale-select select");
  await locale.selectOption("ml");
  await expect(page.locator(".journey-detail-nav")).toContainText("പ്രധാന സവിശേഷതകൾ");
  await expect(page.getByRole("heading", { name: "യാത്രയുടെ പ്രധാന സവിശേഷതകൾ" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "പതിവ് ചോദ്യങ്ങൾ" })).toBeVisible();
  await expect(page.getByRole("button", { name: "ഈ യാത്രയെക്കുറിച്ച് അന്വേഷിക്കൂ" })).toBeVisible();

  await locale.selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".journey-detail-nav")).toContainText("أبرز المزايا");
  await expect(page.getByRole("heading", { name: "الأسئلة الشائعة" })).toBeVisible();
});


test("journey booking calendar, savings guide and route explorer follow Malayalam and Arabic locales", async ({ page }) => {
  await page.goto("/journey/kerala-backwater-and-hills");
  const locale = page.locator(".locale-select select");
  const booking = page.locator("#journey-dates-prices");

  await locale.selectOption("ml");
  await expect(booking.getByRole("heading", { name: "നിങ്ങൾക്ക് അനുയോജ്യമായ തീയതി കണ്ടെത്തൂ." })).toBeVisible();
  await expect(booking.getByLabel("പുറപ്പെടൽ തീയതി കലണ്ടർ")).toBeVisible();
  await expect(booking.getByText("സൂചനാ പ്രതിമാസ സമ്പാദ്യ ലക്ഷ്യം")).toBeVisible();
  await expect(page.getByRole("heading", { name: "വഴിയിലുള്ള സ്ഥലങ്ങൾ" })).toBeVisible();

  await locale.selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(booking.getByRole("heading", { name: "اعثر على موعد يناسبك." })).toBeVisible();
  await expect(booking.getByLabel("تقويم مواعيد المغادرة")).toBeVisible();
  await expect(booking.getByText("هدف الادخار الشهري التقديري")).toBeVisible();
  await expect(page.getByRole("heading", { name: "أماكن على الطريق" })).toBeVisible();
});


test("specialist enquiry capture and review follow Malayalam and Arabic locales", async ({ page }) => {
  await page.goto("/journey/kerala-backwater-and-hills");
  const locale = page.locator(".locale-select select");
  await locale.selectOption("ml");
  await page.getByRole("button", { name: "ഈ യാത്രയെക്കുറിച്ച് അന്വേഷിക്കൂ" }).click();

  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "ആവശ്യമായ വിവരങ്ങൾ നൽകൂ." })).toBeVisible();
  await expect(dialog.getByLabel("നിങ്ങളുടെ പേര്")).toBeVisible();
  await expect(dialog.getByLabel("ഇമെയിൽ വിലാസം")).toBeVisible();
  await expect(dialog.getByLabel("ഫോൺ / വാട്സ്ആപ്പ്")).toBeVisible();
  await expect(dialog.getByText("ഈ യാത്രാ അന്വേഷണവുമായി ബന്ധപ്പെട്ട് എന്നെ ബന്ധപ്പെടാൻ ഞാൻ സമ്മതിക്കുന്നു.")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "അന്വേഷണം പരിശോധിക്കുക" })).toBeVisible();

  await dialog.getByRole("button", { name: "അന്വേഷണ ഫോം അടയ്ക്കുക" }).click();
  await locale.selectOption("ar");
  await page.getByRole("button", { name: "استفسر عن هذه الرحلة" }).click();
  const arabicDialog = page.getByRole("dialog");
  await expect(arabicDialog.getByRole("heading", { name: "ابدأ بالتفاصيل." })).toBeVisible();
  await expect(arabicDialog.getByLabel("اسمك")).toBeVisible();
  await expect(arabicDialog.getByLabel("البريد الإلكتروني")).toBeVisible();
  await expect(arabicDialog.getByLabel("الهاتف / واتساب")).toBeVisible();
  await expect(arabicDialog.getByRole("button", { name: "مراجعة الاستفسار" })).toBeVisible();
});


test("referral partner registration follows Malayalam and Arabic locales", async ({ page }) => {
  await page.goto("/partners");
  const locale = page.locator(".locale-select select");
  await locale.selectOption("ml");
  await page.getByRole("button", { name: "റഫറൽ പാർട്ണറാകൂ" }).click();

  let dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "നല്ല ശുപാർശകളിലൂടെ ഒരുമിച്ച് വളരാം." })).toBeVisible();
  await expect(dialog.getByLabel("നിങ്ങളുടെ പേര്")).toBeVisible();
  await expect(dialog.getByLabel("ഇമെയിൽ")).toBeVisible();
  await expect(dialog.getByLabel("ഫോൺ / വാട്സ്ആപ്പ്")).toBeVisible();
  await expect(dialog.getByLabel("യാത്രകൾ എങ്ങനെ പങ്കിടാൻ ആഗ്രഹിക്കുന്നു?")).toBeVisible();

  await dialog.getByRole("button", { name: "പാർട്ണർ രജിസ്ട്രേഷൻ അടയ്ക്കുക" }).click();
  await locale.selectOption("ar");
  await page.getByRole("button", { name: "انضم كشريك إحالة" }).click();
  dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "لننمو معاً من خلال التوصيات الجيدة." })).toBeVisible();
  await expect(dialog.getByLabel("اسمك")).toBeVisible();
  await expect(dialog.getByLabel("البريد الإلكتروني")).toBeVisible();
  await expect(dialog.getByLabel("الهاتف / واتساب")).toBeVisible();
});


test("public partner contact and service pages follow Malayalam and Arabic locales", async ({ page }) => {
  const locale = page.locator(".locale-select select");
  await page.goto("/partners");
  await locale.selectOption("ml");
  await expect(page.getByRole("heading", { level: 1, name: "നല്ല ശുപാർശകൾക്ക് അംഗീകാരം ലഭിക്കണം." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "നല്ല യാത്രകൾ പങ്കിടാനുള്ള ലളിതമായ വഴി" })).toBeVisible();
  await locale.selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1, name: "التوصيات الجيدة تستحق التقدير." })).toBeVisible();

  await page.goto("/contact");
  await expect(page.getByRole("heading", { level: 1, name: "لنتحدث عن المكان الذي ترغب في زيارته." })).toBeVisible();
  await expect(page.getByRole("button", { name: "أرسل استفساراً" })).toBeVisible();

  await page.goto("/corporate-travel");
  await expect(page.getByRole("heading", { level: 1, name: "تنسيق السفر للفرق والشركات." })).toBeVisible();
  await page.goto("/educational-travel");
  await expect(page.getByRole("heading", { level: 1, name: "رحلات تجعل التعلم واقعاً." })).toBeVisible();
});

test("portal and about pages follow Malayalam and Arabic locales", async ({ page }) => {
  const locale = page.locator(".locale-select select");
  await page.goto("/portal");
  await locale.selectOption("ml");
  await expect(page.getByRole("heading", { level: 1, name: "നിങ്ങളുടെ യാത്രകളിലേക്ക് വീണ്ടും സ്വാഗതം." })).toBeVisible();
  await expect(page.getByText("യാത്രിക അക്കൗണ്ട്")).toBeVisible();

  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1, name: "യാത്ര ഒരു പട്ടികയല്ല. വീട്ടിലേക്ക് കൊണ്ടുപോകുന്നൊരു അനുഭവമാണ്." })).toBeVisible();
  await locale.selectOption("ar");
  await expect(page.getByRole("heading", { level: 1, name: "السفر ليس قائمة مهام. إنه شعور تحمله معك إلى المنزل." })).toBeVisible();
});


test("custom trip request follows Malayalam and Arabic locales", async ({ page }) => {
  await page.goto("/plan-a-trip");
  const locale = page.locator(".locale-select select");
  await locale.selectOption("ml");
  await expect(page.getByRole("heading", { level: 1, name: "നിങ്ങൾക്കായി ഒരു യാത്ര സൃഷ്ടിക്കാം" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "എങ്ങനെ നിങ്ങളെ ബന്ധപ്പെടാം?" })).toBeVisible();
  await expect(page.getByLabel("നിങ്ങളുടെ പേര്")).toBeVisible();
  await expect(page.getByLabel("ഇമെയിൽ")).toBeVisible();
  await expect(page.getByLabel("ഫോൺ / വാട്സ്ആപ്പ്")).toBeVisible();
  await expect(page.getByLabel("ലക്ഷ്യസ്ഥാന ആശയങ്ങൾ")).toBeVisible();
  await expect(page.getByLabel("അധിക കുറിപ്പുകൾ")).toBeVisible();
  await expect(page.getByRole("button", { name: "അഭ്യർത്ഥന പ്രിവ്യൂ തയ്യാറാക്കുക" })).toBeVisible();

  await locale.selectOption("ar");
  await expect(page.getByRole("heading", { level: 1, name: "صمم رحلة تناسبك" })).toBeVisible();
  await expect(page.getByLabel("اسمك")).toBeVisible();
  await expect(page.getByLabel("البريد الإلكتروني")).toBeVisible();
  await expect(page.getByLabel("أفكار الوجهات")).toBeVisible();
  await expect(page.getByRole("button", { name: "إعداد معاينة الطلب" })).toBeVisible();
});

test("experience and booking category discovery follows Malayalam and Arabic locales", async ({ page }) => {
  await page.goto("/experiences");
  const locale = page.locator(".locale-select select");
  await locale.selectOption("ml");
  await expect(page.getByRole("heading", { level: 1, name: "ഓരോ കൗതുകത്തിനും ഒരു യാത്രയുണ്ട്." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "നിങ്ങൾ അനുഭവിക്കാൻ ആഗ്രഹിക്കുന്നത് തിരഞ്ഞെടുക്കൂ." })).toBeVisible();
  await expect(page.getByRole("button", { name: /സാംസ്കാരിക യാത്രകൾ/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /അവധി പാക്കേജുകൾ/ })).toBeVisible();

  await locale.selectOption("ar");
  await expect(page.getByRole("heading", { level: 1, name: "هناك رحلة لكل فضول." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "اختر ما ترغب في تجربته." })).toBeVisible();
  await expect(page.getByRole("button", { name: /رحلات ثقافية/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /باقات العطلات/ })).toBeVisible();
});
