import { expect, test } from "@playwright/test";
import { buildDishaProposalExport } from "../../src/lib/dishaProposalExport";


test("Disha updates traveller, budget and date preferences from a natural-language message", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Ask Disha AI/i }).click();
  const panel = page.locator(".disha-panel");
  const message = panel.getByRole("textbox", { name: "Message Disha" });
  await message.fill("We are 4 adults and 2 children, a family trip for 5 days, budget ₹50,000 per person, from 2027-03-10 to 2027-03-16");
  await panel.getByRole("button", { name: "Send message" }).click();

  await expect(panel.getByText(/I’ve updated your trip/i)).toBeVisible();
  await expect(panel.locator(".disha-planner")).toBeVisible();
  const reply = panel.locator(".disha-message.disha").last();
  await expect(reply).toContainText("set traveller type to Family");
  await expect(reply).toContainText("set adults to 4");
  await expect(reply).toContainText("set children to 2");
  await expect(reply).toContainText("set trip length to 4–6 days");
  await expect(reply).toContainText("set budget range to ₹35,000–₹75,000");
  await expect(reply).toContainText("set budget per person to ₹50,000");
  await expect(reply).toContainText("set departure date to 2027-03-10");
  await expect(reply).toContainText("set return date to 2027-03-16");
});

test("Disha edits route stops, stop duration and order through conversation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Ask Disha AI/i }).click();
  const panel = page.locator(".disha-panel");
  const message = panel.getByRole("textbox", { name: "Message Disha" });
  const send = async (value: string) => {
    await message.fill(value);
    await panel.getByRole("button", { name: "Send message" }).click();
  };

  await send("add Bali to my route");
  await expect(panel.getByLabel("Destination stop 1")).toHaveValue("Bali");
  await send("add Japan to my route");
  await expect(panel.getByLabel("Destination stop 2")).toHaveValue("Japan");
  await send("set Bali to 4 days");
  await expect(panel.getByLabel("Days at stop 1")).toHaveValue("4");
  await send("move Japan before Bali");
  await expect(panel.getByLabel("Destination stop 1")).toHaveValue("Japan");
  await expect(panel.getByLabel("Destination stop 2")).toHaveValue("Bali");
  await send("remove Bali from my route");
  await expect(panel.getByLabel("Destination stop 1")).toHaveValue("Japan");
  await expect(panel.getByLabel("Destination stop 2")).toHaveCount(0);
});


test("Disha maps month flexibility to the planner's supported option", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Ask Disha AI/i }).click();
  const panel = page.locator(".disha-panel");
  await panel.getByRole("textbox", { name: "Message Disha" }).fill("Plan Kerala and keep my dates flexible within the month");
  await panel.getByRole("button", { name: "Send message" }).click();
  await expect(panel.getByRole("button", { name: "Review complete trip proposal" })).toBeVisible();
  await panel.getByRole("button", { name: "Review complete trip proposal" }).click();
  await expect(panel.getByLabel("Date flexibility")).toHaveValue("flexible-month");
});


test("Disha explains its capabilities and can reset a draft on request", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Ask Disha AI/i }).click();
  const panel = page.locator(".disha-panel");
  const message = panel.getByRole("textbox", { name: "Message Disha" });
  const send = async (value: string) => {
    await message.fill(value);
    await panel.getByRole("button", { name: "Send message" }).click();
  };

  await send("What can you do?");
  await expect(panel.locator(".disha-message.disha").last()).toContainText("compare up to three sample journeys");
  await send("add Bali to my route");
  await expect(panel.getByLabel("Destination stop 1")).toHaveValue("Bali");
  await send("start over");
  await expect(panel.locator(".disha-message.disha").last()).toContainText("Let’s start fresh");
  await expect(panel.getByLabel("Destination stop 1")).toHaveCount(0);
});

test("Disha opens offers and contact journeys from natural-language requests", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Ask Disha AI/i }).click();
  const panel = page.locator(".disha-panel");
  await panel.getByRole("textbox", { name: "Message Disha" }).fill("Show me current offers");
  await panel.getByRole("button", { name: "Send message" }).click();
  await expect(page).toHaveURL(/offers/);
  await expect(page.locator("main")).toContainText(/offer|escape/i);

  await page.goto("/");
  await page.getByRole("button", { name: /Ask Disha AI/i }).click();
  await page.locator(".disha-panel").getByRole("textbox", { name: "Message Disha" }).fill("I want to talk to a travel specialist");
  await page.locator(".disha-panel").getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("Disha does not expose a placeholder WhatsApp destination when no number is configured", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Ask Disha AI/i }).click();
  const panel = page.locator(".disha-panel");
  await expect(panel.locator('a[href*="wa.me"]')).toHaveCount(0);
  await expect(panel.getByRole("button", { name: "Contact the travel team" })).toBeVisible();
});


test("Disha builds a complete trip summary with route and assigned daily activities", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Ask Disha AI/i }).click();
  const panel = page.locator(".disha-panel");
  await expect(panel).toBeVisible();
  await panel.getByRole("textbox", { name: "Message Disha" }).fill(
    "Plan Kerala for 4 adults and show me the complete trip proposal"
  );
  await panel.getByRole("button", { name: "Send message" }).click();
  await expect(panel.getByRole("button", { name: "Review complete trip proposal" })).toBeVisible();
  await panel.getByRole("button", { name: "Review complete trip proposal" }).click();
  await expect(panel.locator(".disha-planner")).toBeVisible();
  await panel.getByRole("button", { name: "Find my journeys" }).click();
  await expect(panel.locator(".disha-matches")).toBeVisible();
  const summary = panel.locator(".disha-message.traveller").last();
  await expect(summary).toContainText("Plan my trip:");
  await expect(summary).toContainText("Traveller type:");
  await expect(summary).toContainText("Route:");
  await expect(summary).toContainText("Daily activities:");
});


test("Disha proposal export escapes traveller content and keeps its demo-only disclaimer", async () => {
  const proposal = buildDishaProposalExport(
    'Kerala <script>alert("x")</script>',
    {
      destination: "Kerala & Goa",
      travellerType: "Family",
      travelStyle: "Nature",
      adults: 2,
      children: 1,
      duration: "7 days",
      interests: "Nature",
      budget: "₹35,000–₹75,000",
      travelPeriod: "October 2027",
      route: [{ destination: "<img src=x onerror=alert(1)>", days: 3 }],
      itinerary: [{ day: 1, destination: "Kerala", title: "<script>bad()</script>", detail: "Backwaters & tea gardens" }],
    },
    {
      perPerson: 35000,
      groupSize: 3,
      groupTotal: 105000,
      scenario: "Balanced",
      categories: [{ label: "Accommodation", share: 35, perPerson: 12250, group: 36750 }],
    },
  );

  expect(proposal.fileName).toBe("kerala-script-alert-x-script");
  expect(proposal.html).toContain("Kerala &amp; Goa");
  expect(proposal.html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
  expect(proposal.html).not.toContain("<script>alert");
  expect(proposal.html).toContain("Planning draft · Not a confirmed booking");
  expect(proposal.html).toContain("No reservation, availability or payment is confirmed.");
  expect(proposal.html).toContain("Indicative budget allocation");
});
