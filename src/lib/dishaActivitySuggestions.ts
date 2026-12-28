import type { Tour } from "../data";

type RouteStop = { id: string; name: string; days: number };

type ActivitySuggestion = {
  id: string;
  title: string;
  detail: string;
  source: string;
  destination: string;
  tourId: string;
  score: number;
  matchedStopId?: string;
  matchReason: string;
};

type ActivitySuggestionOptions = {
  destination: string;
  interest: string;
  travellerGroup: string;
  routeStops: RouteStop[];
};

const interestTerms: Record<string, string[]> = {
  "Nature & outdoors": ["nature", "mountain", "forest", "backwater", "valley", "outdoor", "lake", "tea", "trail"],
  "Culture & food": ["culture", "food", "heritage", "temple", "history", "local", "market", "village", "walk"],
  Relaxation: ["slow", "relax", "beach", "island", "spa", "lake", "quiet", "leisure"],
  Adventure: ["adventure", "trek", "hiking", "bike", "mountain", "outdoor", "ride"],
  "A little of everything": [],
};

const travellerTerms: Record<string, string[]> = {
  Family: ["family", "child", "children", "wildlife", "beach", "gentle", "easy", "cultural"],
  Solo: ["walk", "market", "food", "culture", "local", "trek", "museum"],
  Couple: ["sunset", "beach", "scenic", "romantic", "dining", "cruise", "relax"],
  Friends: ["adventure", "night", "food", "trek", "bike", "water", "outdoor"],
};

export function getActivitySuggestions(
  tours: Tour[],
  { destination, interest, travellerGroup, routeStops }: ActivitySuggestionOptions,
): ActivitySuggestion[] {
  const requested = destination.split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
  const sourceTours = tours.filter(tour =>
    !requested.length || requested.some(place =>
      tour.country.toLowerCase() === place ||
      tour.location.toLowerCase().includes(place) ||
      tour.title.toLowerCase().includes(place),
    ),
  );
  const selectedInterestTerms = interestTerms[interest] || [];
  const candidates = sourceTours.flatMap(tour => [
    ...tour.highlights.map((title, index) => ({
      id: tour.id + "-highlight-" + index,
      title,
      detail: tour.summary,
      source: tour.title,
      destination: tour.location,
      tourId: tour.id,
    })),
    ...tour.itinerary.map((day, index) => ({
      id: tour.id + "-day-" + index,
      title: day.title,
      detail: day.detail,
      source: tour.title,
      destination: tour.location,
      tourId: tour.id,
    })),
  ]);
  const seen = new Set<string>();
  const selectedTravellerTerms = travellerTerms[travellerGroup] || [];

  return candidates.map(item => {
    const searchable = (item.title + " " + item.detail).toLowerCase();
    const interestScore = selectedInterestTerms.filter(term => searchable.includes(term)).length;
    const travellerScore = selectedTravellerTerms.filter(term => searchable.includes(term)).length;
    const matchedStop = routeStops.find(stop =>
      item.destination.toLowerCase().includes(stop.name.toLowerCase()) ||
      stop.name.toLowerCase().includes(item.destination.toLowerCase()),
    );
    const routeScore = matchedStop ? 3 : 0;
    const score = interestScore * 2 + travellerScore + routeScore;
    const reason = matchedStop
      ? "Matches your " + matchedStop.name + " route stop"
      : travellerScore
        ? "Includes themes that may suit " + travellerGroup.toLowerCase() + " travellers"
        : interestScore
          ? "Matches your " + interest.toLowerCase() + " interest"
          : "A sample idea to explore";
    return { ...item, score, matchedStopId: matchedStop?.id, matchReason: reason };
  }).filter(item => {
    const key = item.title.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((left, right) => right.score - left.score).slice(0, 6);
}
