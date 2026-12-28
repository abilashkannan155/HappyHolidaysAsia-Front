import type { TripBrief } from "../types/tripBrief";

type RouteStop = { id: string; name: string; days: number };
type DraftDay = { id: string; day: string; title: string; detail: string; stopId?: string };

type DishaTripBriefInput = {
  destination: string;
  travellerGroup: string;
  travelStyle: string;
  travellers: string;
  children: string;
  tripLength: string;
  interest: string;
  budget: string;
  travelMonth: string;
  startDate: string;
  endDate: string;
  dateFlexibility: string;
  routeStops: RouteStop[];
  draftDays: DraftDay[];
  comparison?: string;
  tourTitle?: string;
};

export function buildDishaTripBrief(input: DishaTripBriefInput): TripBrief {
  return {
    destination: input.destination,
    travellerType: input.travellerGroup,
    travelStyle: input.travelStyle,
    adults: Number(input.travellers) || 1,
    children: Number(input.children) || 0,
    duration: input.tripLength,
    interests: input.interest,
    budget: input.budget,
    travelPeriod: input.travelMonth || "Flexible",
    travelStartDate: input.startDate || undefined,
    travelEndDate: input.endDate || undefined,
    dateFlexibility: input.dateFlexibility,
    route: input.routeStops.map(stop => ({ destination: stop.name, days: stop.days })),
    itinerary: input.draftDays.map((day, index) => ({
      day: Number(day.day.match(/\\d+/)?.[0] || index + 1),
      destination: input.routeStops.find(stop => stop.id === day.stopId)?.name || "Unassigned",
      title: day.title,
      detail: day.detail,
    })),
    comparedJourneys: input.comparison ? input.comparison.split("; ") : [],
    selectedJourney: input.tourTitle,
  };
}
