export type DishaRouteStop = { id: string; name: string; days: number };
export type DishaDraftDay = { id: string; day: string; title: string; detail: string; stopId?: string };

export function sequenceDishaDraftByRoute(routeStops: DishaRouteStop[], draftDays: DishaDraftDay[]): DishaDraftDay[] {
  if (!routeStops.length || !draftDays.length) return draftDays;
  const totalDays = routeStops.reduce((sum, stop) => sum + Math.max(1, stop.days), 0);
  const stopForDay = (dayNumber: number) => {
    let cumulative = 0;
    for (const stop of routeStops) {
      cumulative += Math.max(1, stop.days);
      if (dayNumber <= cumulative) return stop;
    }
    return routeStops[routeStops.length - 1];
  };
  return draftDays.map((day, index) => {
    const dayNumber = Math.min(totalDays, Math.floor(index * totalDays / Math.max(1, draftDays.length)) + 1);
    return { ...day, day: "Day " + dayNumber, stopId: stopForDay(dayNumber).id };
  }).sort((left, right) => Number(left.day.match(/\d+/)?.[0] || 0) - Number(right.day.match(/\d+/)?.[0] || 0));
}

type FitResult =
  | { status: "invalid-date" }
  | { status: "too-short" }
  | { status: "fitted"; totalDays: number; routeStops: DishaRouteStop[]; draftDays: DishaDraftDay[] };

export function fitDishaRouteToDates(routeStops: DishaRouteStop[], draftDays: DishaDraftDay[], startDate: string, endDate: string): FitResult {
  const start = Date.parse(startDate + "T00:00:00Z");
  const end = Date.parse(endDate + "T00:00:00Z");
  const totalDays = Math.round((end - start) / 86400000) + 1;
  if (!Number.isFinite(totalDays) || totalDays < 1) return { status: "invalid-date" };
  if (totalDays < routeStops.length) return { status: "too-short" };

  const weights = routeStops.map(stop => Math.max(1, Number(stop.days) || 1));
  const weightTotal = weights.reduce((sum, value) => sum + value, 0);
  const exact = weights.map(weight => totalDays * weight / weightTotal);
  const allocations = exact.map(value => Math.floor(value));
  const remaining = totalDays - allocations.reduce((sum, value) => sum + value, 0);
  exact.map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((left, right) => right.remainder - left.remainder)
    .slice(0, remaining)
    .forEach(item => allocations[item.index]++);

  const nextStops = routeStops.map((stop, index) => ({ ...stop, days: allocations[index] }));
  const stopForDay = (dayNumber: number) => {
    let cumulative = 0;
    for (const stop of nextStops) {
      cumulative += stop.days;
      if (dayNumber <= cumulative) return stop;
    }
    return nextStops[nextStops.length - 1];
  };
  const nextDraftDays = draftDays.map((day, index) => {
    const dayNumber = Math.min(totalDays, Math.floor(index * totalDays / Math.max(1, draftDays.length)) + 1);
    return { ...day, day: "Day " + dayNumber, stopId: stopForDay(dayNumber).id };
  }).sort((left, right) => Number(left.day.match(/\d+/)?.[0] || 0) - Number(right.day.match(/\d+/)?.[0] || 0));

  return { status: "fitted", totalDays, routeStops: nextStops, draftDays: nextDraftDays };
}
