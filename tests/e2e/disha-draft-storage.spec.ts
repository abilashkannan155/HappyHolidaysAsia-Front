import { expect, test } from "@playwright/test";
import { parseDishaStoredDraft } from "../../src/lib/dishaDraftStorage";

const validDraft = {
  version: 1,
  savedAt: "2026-12-28T10:00:00.000Z",
  routeStops: [{ id: "kerala", name: "Kerala", days: 3 }],
  draftDays: [{ id: "day-1", day: "Day 1", title: "Arrival", detail: "Arrive in Kochi." }],
};

test("restores a valid saved draft and supplies the established defaults", () => {
  const result = parseDishaStoredDraft(JSON.stringify(validDraft));

  expect(result).toMatchObject({
    version: 1,
    savedAt: validDraft.savedAt,
    destination: "",
    routeStops: validDraft.routeStops,
    travelStyle: "Any style",
    travellerGroup: "Not specified",
    travellers: "2",
    children: "0",
    tripLength: "Any duration",
    interest: "A little of everything",
    budget: "Flexible",
    budgetPerPerson: "35000",
    budgetScenario: "balanced",
    dateFlexibility: "flexible-3",
    draftDays: validDraft.draftDays,
    draftTitle: "My travel proposal",
  });
});

test("preserves all supplied optional planner values", () => {
  const result = parseDishaStoredDraft(JSON.stringify({
    ...validDraft,
    destination: "Kerala, Goa",
    travelStyle: "Culture",
    travellerGroup: "Family",
    travellers: "4",
    children: "2",
    tripLength: "7 days",
    interest: "Food",
    budget: "₹80,000",
    budgetPerPerson: "20000",
    budgetScenario: "comfort",
    travelMonth: "March",
    startDate: "2027-03-10",
    endDate: "2027-03-16",
    dateFlexibility: "fixed",
    draftTitle: "Family holiday",
  }));

  expect(result).toMatchObject({
    destination: "Kerala, Goa",
    travelStyle: "Culture",
    travellerGroup: "Family",
    travellers: "4",
    children: "2",
    tripLength: "7 days",
    interest: "Food",
    budget: "₹80,000",
    budgetPerPerson: "20000",
    budgetScenario: "comfort",
    travelMonth: "March",
    startDate: "2027-03-10",
    endDate: "2027-03-16",
    dateFlexibility: "fixed",
    draftTitle: "Family holiday",
  });
});

test("rejects malformed JSON and unsupported draft versions", () => {
  expect(parseDishaStoredDraft("{invalid")).toBeNull();
  expect(parseDishaStoredDraft(JSON.stringify({ ...validDraft, version: 2 }))).toBeNull();
});

test("rejects malformed route stops and itinerary days", () => {
  expect(parseDishaStoredDraft(JSON.stringify({
    ...validDraft,
    routeStops: [{ id: "kerala", name: "Kerala", days: "3" }],
  }))).toBeNull();
  expect(parseDishaStoredDraft(JSON.stringify({
    ...validDraft,
    draftDays: [{ id: "day-1", day: "Day 1", title: "Arrival" }],
  }))).toBeNull();
});

test("rejects missing route and itinerary arrays", () => {
  expect(parseDishaStoredDraft(JSON.stringify({ version: 1, savedAt: validDraft.savedAt }))).toBeNull();
});
