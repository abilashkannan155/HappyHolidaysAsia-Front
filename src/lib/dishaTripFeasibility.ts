export type FeasibilityRouteStop = { id: string; name: string; days: number };
export type FeasibilityDraftDay = { id: string; day: string; title: string; detail: string; stopId?: string };
export type TripFeasibilityFinding = { kind: "warning" | "info"; title: string; detail: string };
export type TripFeasibility = {
  plannedDays: number;
  activityCount: number;
  findings: TripFeasibilityFinding[];
  hasWarnings: boolean;
};

type TripFeasibilityInput = {
  routeStops: FeasibilityRouteStop[];
  draftDays: FeasibilityDraftDay[];
  tripLength: string;
  startDate: string;
  endDate: string;
};

export function assessTripFeasibility({
  routeStops,
  draftDays,
  tripLength,
  startDate,
  endDate,
}: TripFeasibilityInput): TripFeasibility {
  const plannedDays = routeStops.reduce((sum, stop) => sum + Math.max(1, Number(stop.days) || 1), 0);
  const counts = new Map<number, number>();
  const findings: TripFeasibilityFinding[] = [];

  if (!routeStops.length) findings.push({ kind: "info", title: "Route not set", detail: "Add destination stops with planned day counts to review the pacing of your trip." });
  if (startDate && endDate) {
    const start = Date.parse(startDate + "T00:00:00Z");
    const end = Date.parse(endDate + "T00:00:00Z");
    const selectedDays = Math.round((end - start) / 86400000) + 1;
    if (!Number.isFinite(selectedDays) || selectedDays < 1) findings.push({ kind: "warning", title: "Travel dates need review", detail: "Choose a return date on or after your departure date." });
    else if (plannedDays && selectedDays !== plannedDays) findings.push({ kind: "warning", title: "Route duration differs from travel dates", detail: "Your selected dates cover " + selectedDays + " calendar days, but your route allocates " + plannedDays + ". Fit the route to dates or adjust destination day counts. Travel time is not yet accounted for." });
  }
  if (!draftDays.length) findings.push({ kind: "info", title: "No activities added yet", detail: "Add experiences from discovery or create itinerary days to check your daily workload." });
  draftDays.forEach((day, index) => {
    const dayNumber = Number(day.day.match(/\\d+/)?.[0] || index + 1);
    counts.set(dayNumber, (counts.get(dayNumber) || 0) + 1);
    if (!day.stopId || !routeStops.some(stop => stop.id === day.stopId)) findings.push({ kind: "warning", title: day.title || "Activity " + (index + 1) + " is unassigned", detail: "Choose a destination stop so this activity has a clear place in your route." });
    if (plannedDays && dayNumber > plannedDays) findings.push({ kind: "warning", title: "Day " + dayNumber + " is outside the route duration", detail: "Your route currently allows " + plannedDays + " planned days. Re-sequence the itinerary or extend a stop." });
  });
  const overloaded = [...counts.entries()].filter(([, count]) => count > 3);
  overloaded.forEach(([day, count]) => findings.push({ kind: "warning", title: "Day " + day + " may be too busy", detail: count + " activities are assigned to one day. Consider moving one or keeping flexible time." }));
  if (plannedDays && draftDays.length && counts.size < plannedDays) findings.push({ kind: "info", title: "Flexible time remains", detail: (plannedDays - counts.size) + " planned day(s) have no listed activity. That may be intentional for rest, transfers or independent exploration." });
  if (plannedDays && tripLength === "1–3 days" && plannedDays > 3) findings.push({ kind: "warning", title: "Route exceeds selected duration", detail: "The route has " + plannedDays + " planned days, while the selected duration is 1–3 days." });
  if (plannedDays && tripLength === "4–6 days" && (plannedDays < 4 || plannedDays > 6)) findings.push({ kind: "warning", title: "Route and duration differ", detail: "The route has " + plannedDays + " planned days, outside the selected 4–6 day range." });
  if (plannedDays && tripLength === "7+ days" && plannedDays < 7) findings.push({ kind: "warning", title: "Route is shorter than selected duration", detail: "The route has " + plannedDays + " planned days, while the selected duration is 7+ days." });

  return { plannedDays, activityCount: draftDays.length, findings, hasWarnings: findings.some(item => item.kind === "warning") };
}
