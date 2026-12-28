import { expect, test } from "@playwright/test";
import { buildDishaProposalExport } from "../../src/lib/dishaProposalExport";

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
