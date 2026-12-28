export type DishaPlanRouteStop = { id: string; name: string; days: number };
export type DishaPlanDraftDay = { id: string; day: string; title: string; detail: string; stopId?: string };

export type DishaPlanSummaryInput = {
  destination: string;
  travellerGroup: string;
  travelStyle: string;
  travellers: string;
  children: string;
  tripLength: string;
  interest: string;
  budget: string;
  travelMonth: string;
  routeStops: DishaPlanRouteStop[];
  draftDays: DishaPlanDraftDay[];
};

export function buildDishaPlanSummary(input: DishaPlanSummaryInput): string {
  const route = input.routeStops.map(stop => stop.name + " (" + stop.days + " days)").join(" → ") || "To be decided";
  const activities = input.draftDays.map(day => {
    const stop = input.routeStops.find(item => item.id === day.stopId);
    return day.day + " at " + (stop?.name || "unassigned") + ": " + day.title;
  }).join("; ");
  return "Plan my trip: " + (input.destination || "Open to suggestions") +
    " · Traveller type: " + input.travellerGroup +
    " · " + input.travelStyle +
    " · " + input.travellers + " adult(s), " + input.children + " child(ren)" +
    " · " + input.tripLength +
    " · " + input.interest +
    " · " + input.budget +
    (input.travelMonth ? " · " + input.travelMonth : "") +
    " · Route: " + route +
    " · Daily activities: " + activities;
}
