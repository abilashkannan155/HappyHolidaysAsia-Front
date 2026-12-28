import type { Tour } from "../data";

type Destination = {
  name: string;
  country: string;
  note: string;
  image: string;
};

type RecommendationPreferences = {
  interest: string;
  budget: string;
  travelStyle: string;
  tripLength: string;
};

export type DestinationRecommendation = Destination & {
  catalogueTours: Tour[];
  score: number;
  reason: string;
};

const interestTerms: Record<string, string[]> = {
  "Nature & outdoors": ["nature", "mountain", "forest", "backwater", "valley", "outdoor", "island", "lake"],
  "Culture & food": ["culture", "food", "heritage", "temple", "history", "local", "city", "tradition"],
  Relaxation: ["slow", "relax", "beach", "island", "spa", "lake", "retreat"],
  Adventure: ["adventure", "trek", "hiking", "bike", "mountain", "outdoor", "road"],
  "A little of everything": [],
};

const matchesBudget = (tour: Tour, budget: string): boolean =>
  budget === "Flexible" ||
  (budget === "Under ₹15,000" && tour.price < 15000) ||
  (budget === "₹15,000–₹35,000" && tour.price >= 15000 && tour.price <= 35000) ||
  (budget === "₹35,000–₹75,000" && tour.price > 35000 && tour.price <= 75000) ||
  (budget === "₹75,000+" && tour.price > 75000);

const matchesDuration = (tour: Tour, tripLength: string): boolean => {
  const days = Number((tour.duration.match(/\d+/) || [])[0] || 0);
  return tripLength === "Any duration" ||
    (tripLength === "1–3 days" && days >= 1 && days <= 3) ||
    (tripLength === "4–6 days" && days >= 4 && days <= 6) ||
    (tripLength === "7+ days" && days >= 7);
};

const matchesStyle = (tour: Tour, travelStyle: string): boolean =>
  travelStyle === "Any style" ||
  tour.category.toLowerCase().includes(travelStyle.toLowerCase()) ||
  (travelStyle === "Adventure" && /bike|adventure|nature/i.test(tour.title + " " + tour.summary));

export function getDestinationRecommendations(
  destinations: Destination[],
  tours: Tour[],
  preferences: RecommendationPreferences,
): DestinationRecommendation[] {
  const terms = interestTerms[preferences.interest] || [];

  return destinations.map((place) => {
    const catalogueTours = tours.filter(
      (tour) => tour.country.toLowerCase() === place.country.toLowerCase(),
    );
    const searchableText = [
      place.name,
      place.country,
      place.note,
      ...catalogueTours.flatMap((tour) => [
        tour.title,
        tour.summary,
        tour.category,
        ...tour.highlights,
      ]),
    ].join(" ").toLowerCase();

    const matchedTerms = terms.filter((term) => searchableText.includes(term));
    const budgetFits = catalogueTours.filter((tour) => matchesBudget(tour, preferences.budget));
    const styleFits = catalogueTours.filter((tour) => matchesStyle(tour, preferences.travelStyle));
    const durationFits = catalogueTours.filter((tour) => matchesDuration(tour, preferences.tripLength));
    const score =
      matchedTerms.length * 3 +
      (budgetFits.length ? 2 : 0) +
      (styleFits.length ? 2 : 0) +
      (durationFits.length ? 1 : 0) +
      (catalogueTours.length ? 1 : 0);
    const reason = matchedTerms.length
      ? "Matches your " + preferences.interest.toLowerCase() + " interests"
      : budgetFits.length
        ? "Has sample journeys in your budget range"
        : "Explore this destination's sample experiences";

    return { ...place, catalogueTours, score, reason };
  }).sort((left, right) => right.score - left.score || left.name.localeCompare(right.name)).slice(0, 3);
}
