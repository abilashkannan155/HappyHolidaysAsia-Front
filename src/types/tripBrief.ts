export type TripBrief = {
  destination: string;
  travellerType: string;
  travelStyle: string;
  adults: number;
  children: number;
  duration: string;
  interests: string;
  budget: string;
  travelPeriod: string;
  route: { destination: string; days: number }[];
  itinerary: { day: number; destination: string; title: string; detail: string }[];
  comparedJourneys?: string[];\n  selectedJourney?: string;
};

export function formatTripBrief(brief: TripBrief): string {
  return [
    "Trip planning brief",
    "Destination: " + (brief.destination || "To be discussed"),
    "Traveller type: " + brief.travellerType,
    "Travel style: " + brief.travelStyle,
    "Travellers: " + brief.adults + " adults, " + brief.children + " children",
    "Duration: " + brief.duration,
    "Interests: " + brief.interests,
    "Budget per person: " + brief.budget,
    "Travel period: " + brief.travelPeriod,
    "Route: " + (brief.route.length ? brief.route.map(stop => stop.destination + " (" + stop.days + " days)").join(" → ") : "To be decided"),
    "Itinerary: " + (brief.itinerary.length ? brief.itinerary.map(day => "Day " + day.day + " - " + day.destination + ": " + day.title + (day.detail ? " — " + day.detail : "")).join(" | ") : "To be planned"),
    "Shortlisted journeys: " + (brief.comparedJourneys?.length ? brief.comparedJourneys.join(" | ") : "None selected"),\n    "Selected journey: " + (brief.selectedJourney || "Not selected")
  ].join("\n");
}
