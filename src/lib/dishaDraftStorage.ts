export type DishaStoredRouteStop = { id: string; name: string; days: number };
export type DishaStoredDraftDay = { id: string; day: string; title: string; detail: string; stopId?: string };

export type DishaStoredDraft = {
  version: 1;
  savedAt: string;
  destination: string;
  routeStops: DishaStoredRouteStop[];
  travelStyle: string;
  travellerGroup: string;
  travellers: string;
  children: string;
  tripLength: string;
  interest: string;
  budget: string;
  budgetPerPerson: string;
  budgetScenario: string;
  travelMonth: string;
  startDate: string;
  endDate: string;
  dateFlexibility: string;
  draftDays: DishaStoredDraftDay[];
  draftTitle: string;
};

const stringOr = (value: unknown, fallback: string) => typeof value === "string" ? value : fallback;

export function parseDishaStoredDraft(raw: string): DishaStoredDraft | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const draft = value as Record<string, unknown>;
    if (
      draft.version !== 1 ||
      typeof draft.savedAt !== "string" ||
      !Array.isArray(draft.routeStops) ||
      !Array.isArray(draft.draftDays)
    ) return null;

    const routeStops = draft.routeStops as unknown[];
    const draftDays = draft.draftDays as unknown[];
    if (!routeStops.every(stop => {
      if (!stop || typeof stop !== "object") return false;
      const item = stop as Record<string, unknown>;
      return typeof item.id === "string" && typeof item.name === "string" && typeof item.days === "number" && Number.isFinite(item.days);
    })) return null;
    if (!draftDays.every(day => {
      if (!day || typeof day !== "object") return false;
      const item = day as Record<string, unknown>;
      return typeof item.id === "string" && typeof item.day === "string" && typeof item.title === "string" && typeof item.detail === "string";
    })) return null;

    return {
      version: 1,
      savedAt: draft.savedAt,
      destination: stringOr(draft.destination, ""),
      routeStops: routeStops as DishaStoredRouteStop[],
      travelStyle: stringOr(draft.travelStyle, "Any style"),
      travellerGroup: stringOr(draft.travellerGroup, "Not specified"),
      travellers: stringOr(draft.travellers, "2"),
      children: stringOr(draft.children, "0"),
      tripLength: stringOr(draft.tripLength, "Any duration"),
      interest: stringOr(draft.interest, "A little of everything"),
      budget: stringOr(draft.budget, "Flexible"),
      budgetPerPerson: stringOr(draft.budgetPerPerson, "35000"),
      budgetScenario: stringOr(draft.budgetScenario, "balanced"),
      travelMonth: stringOr(draft.travelMonth, ""),
      startDate: stringOr(draft.startDate, ""),
      endDate: stringOr(draft.endDate, ""),
      dateFlexibility: stringOr(draft.dateFlexibility, "flexible-3"),
      draftDays: draftDays as DishaStoredDraftDay[],
      draftTitle: stringOr(draft.draftTitle, "My travel proposal"),
    };
  } catch {
    return null;
  }
}
