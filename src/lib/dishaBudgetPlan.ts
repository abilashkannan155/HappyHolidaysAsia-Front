export type DishaBudgetScenario = "economy" | "balanced" | "comfort";
type BudgetInput = { budgetPerPerson: string; budgetScenario: string; travellers: string; children: string; budget: string; travelStyle: string; tripLength: string };
const budgetAllocation = [
  { label: "Accommodation", share: 35, note: "Stays and room preferences" },
  { label: "Transport", share: 25, note: "Local transfers and intercity travel" },
  { label: "Food", share: 15, note: "Meals beyond included items" },
  { label: "Experiences", share: 15, note: "Guides, entries and activities" },
  { label: "Flexibility reserve", share: 10, note: "A buffer for changes and incidentals" },
];

export function getDishaBudgetPlan({ budgetPerPerson, budgetScenario, travellers, children, budget, travelStyle, tripLength }: BudgetInput) {
  const perPerson = Math.max(0, Number(budgetPerPerson) || 0);
  const adults = Math.max(1, Number(travellers) || 1);
  const childCount = Math.max(0, Number(children) || 0);
  const groupSize = adults + childCount;
  const scenarios: Record<string, { label: string; shares: number[] }> = {
    economy: { label: "Economy", shares: [28, 28, 16, 12, 16] },
    balanced: { label: "Balanced", shares: [35, 25, 15, 15, 10] },
    comfort: { label: "Comfort", shares: [45, 20, 15, 15, 5] },
  };
  const scenario = scenarios[budgetScenario] || scenarios.balanced;
  const categories = budgetAllocation.map((item, index) => ({ ...item, share: scenario.shares[index], perPerson: Math.round(perPerson * scenario.shares[index] / 100), group: Math.round(perPerson * groupSize * scenario.shares[index] / 100) }));
  const budgetEstimate = { perPerson, groupSize, groupTotal: perPerson * groupSize, scenario: scenario.label, categories };
  const bands: Record<string, { min: number; max: number }> = {
    "Under ₹15,000": { min: 0, max: 14999 },
    "₹15,000–₹35,000": { min: 15000, max: 35000 },
    "₹35,000–₹75,000": { min: 35000, max: 75000 },
    "₹75,000+": { min: 75000, max: Number.POSITIVE_INFINITY },
  };
  const band = bands[budget];
  const alignment = band ? perPerson < band.min ? "below" : perPerson > band.max ? "above" : "within" : "flexible";
  const ideas = [
    { title: "Keep dates flexible", detail: "Compare nearby departure dates and weekdays before choosing a fixed travel window.", reason: "Date flexibility can reveal different supplier offers; no saving is assumed here." },
    { title: "Compare room sharing", detail: "Ask for twin, triple and family-room options before confirming accommodation.", reason: "The right room configuration may reduce the per-person stay cost for groups." },
    { title: "Simplify intercity transfers", detail: "Review whether fewer destination changes would make the route easier to manage.", reason: "Fewer transfers can reduce logistics and time spent moving, subject to actual route pricing." },
    { title: "Mix paid and free experiences", detail: "Balance ticketed attractions with markets, walks, beaches and other no-ticket experiences.", reason: "This can protect the experiences budget without removing every paid highlight." },
    { title: "Choose local dining options", detail: "Mix local restaurants and casual meals with selected special dining experiences.", reason: "Meal choices can be adjusted without assuming a fixed per-meal saving." },
  ];
  const recommendations = [...ideas];
  if (travelStyle === "Luxury" || budgetScenario === "comfort") recommendations.unshift({ title: "Protect the essentials, simplify the extras", detail: "Keep your preferred stay standard where it matters and review optional add-ons, premium transfers and paid upgrades.", reason: "This preserves the main comfort preference while creating room to adjust discretionary items." });
  if (Number(children) > 0) recommendations.push({ title: "Request family-specific pricing", detail: "Ask the travel team to confirm child ages, room occupancy, child fares and any family inclusions.", reason: "The current group estimate counts each child like an adult; actual supplier rules may differ." });
  if (tripLength === "7+ days") recommendations.push({ title: "Review the route length", detail: "Compare the full multi-stop route with a slower version using fewer bases.", reason: "A simpler route may reduce transfer complexity; confirm any price impact with suppliers." });
  const scenarioOptions = [
    { id: "economy", label: "Economy", description: "More weight to transport and flexibility; lower accommodation share." },
    { id: "balanced", label: "Balanced", description: "Even comfort across stays, transport and experiences." },
    { id: "comfort", label: "Comfort", description: "More weight to accommodation and a smaller flexibility reserve." },
  ];
  return { budgetEstimate, budgetOptimisation: { alignment, band: budget, hasReference: Boolean(band), recommendations, scenarioOptions } };
}
