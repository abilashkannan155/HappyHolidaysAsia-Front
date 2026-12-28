import { expect, test } from "@playwright/test";
import { fitDishaRouteToDates, sequenceDishaDraftByRoute } from "../../src/lib/dishaRouteScheduling";

const stops = [
  { id: "kerala", name: "Kerala", days: 2 },
  { id: "goa", name: "Goa", days: 1 },
];
const draft = [
  { id: "d1", day: "Day 1", title: "Arrival", detail: "Arrive and settle in." },
  { id: "d2", day: "Day 2", title: "Backwaters", detail: "Explore the backwaters." },
  { id: "d3", day: "Day 3", title: "Coast", detail: "Travel to the coast." },
  { id: "d4", day: "Day 4", title: "Free time", detail: "Keep the day flexible." },
];

test("route sequencing assigns draft days in destination order without mutating inputs", () => {
  const result = sequenceDishaDraftByRoute(stops, draft);

  expect(result.map(day => day.id)).toEqual(["d1", "d2", "d3", "d4"]);
  expect(result.map(day => day.day)).toEqual(["Day 1", "Day 1", "Day 2", "Day 3"]);
  expect(result.map(day => day.stopId)).toEqual(["kerala", "kerala", "kerala", "goa"]);
  expect(result[0]).toMatchObject({ title: "Arrival", detail: "Arrive and settle in." });
  expect(draft.every(day => day.stopId === undefined)).toBe(true);
  expect(stops.map(stop => stop.days)).toEqual([2, 1]);
});

test("route sequencing leaves an empty draft unchanged", () => {
  expect(sequenceDishaDraftByRoute(stops, [])).toEqual([]);
});

test("date fitting distributes all inclusive days proportionally and maps draft days to stops", () => {
  const result = fitDishaRouteToDates(stops, draft, "2027-03-10", "2027-03-16");

  expect(result.status).toBe("fitted");
  if (result.status !== "fitted") return;
  expect(result.totalDays).toBe(7);
  expect(result.routeStops.map(stop => stop.days)).toEqual([5, 2]);
  expect(result.routeStops.reduce((sum, stop) => sum + stop.days, 0)).toBe(7);
  expect(result.draftDays).toHaveLength(4);
  expect(result.draftDays.every(day => result.routeStops.some(stop => stop.id === day.stopId))).toBe(true);
  expect(stops.map(stop => stop.days)).toEqual([2, 1]);
});

test("date fitting rejects a return date before departure", () => {
  expect(fitDishaRouteToDates(stops, draft, "2027-03-16", "2027-03-10")).toEqual({ status: "invalid-date" });
});

test("date fitting rejects a window shorter than the number of route stops", () => {
  expect(fitDishaRouteToDates(stops, draft, "2027-03-10", "2027-03-10")).toEqual({ status: "too-short" });
});

test("date fitting rejects malformed date input", () => {
  expect(fitDishaRouteToDates(stops, draft, "not-a-date", "2027-03-16")).toEqual({ status: "invalid-date" });
});
