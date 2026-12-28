import type { Tour } from "../data";

type Destination = { name: string; country: string };
type DishaTourFilters = { destination: string; travelStyle: string; budget: string; tripLength: string; interest: string };

export function getDishaFilteredTours(tours: Tour[], destinations: Destination[], { destination, travelStyle, budget, tripLength, interest }: DishaTourFilters): Tour[] {
  return tours.filter(t => {
    const requestedPlaces = destination.split(",").map(place => place.trim().toLowerCase()).filter(Boolean);
    const placeMatch = !requestedPlaces.length || destination === "Surprise me" || requestedPlaces.some(place => [t.location, t.country, t.title].join(" ").toLowerCase().includes(place) || destinations.some(d => d.name.toLowerCase() === place && t.country.toLowerCase() === d.country.toLowerCase()));
    const styleMatch = travelStyle === "Any style" || t.category.toLowerCase().includes(travelStyle.toLowerCase()) || (travelStyle === "Adventure" && /bike|himalaya|nature/i.test([t.title, t.category, t.summary].join(" "))) || (travelStyle === "Culture & heritage" && /culture|heritage|history|japan|temple/i.test([t.title, t.summary, t.location].join(" ")));
    const budgetMatch = budget === "Flexible" || (budget === "Under ₹15,000" && t.price < 15000) || (budget === "₹15,000–₹35,000" && t.price >= 15000 && t.price <= 35000) || (budget === "₹35,000–₹75,000" && t.price > 35000 && t.price <= 75000) || (budget === "₹75,000+" && t.price > 75000);
    const durationDays = Number((t.duration.match(/\\d+/) || [])[0] || 0);
    const durationMatch = tripLength === "Any duration" || (tripLength === "1–3 days" && durationDays >= 1 && durationDays <= 3) || (tripLength === "4–6 days" && durationDays >= 4 && durationDays <= 6) || (tripLength === "7+ days" && durationDays >= 7);
    const interestMatch = interest === "A little of everything" || (interest === "Nature & outdoors" && /nature|mountain|forest|backwater|outdoor|valley/i.test([t.title, t.summary, t.highlights.join(" ")].join(" "))) || (interest === "Culture & food" && /culture|food|heritage|temple|local|city/i.test([t.title, t.summary, t.highlights.join(" ")].join(" "))) || (interest === "Relaxation" && /slow|relax|beach|island|spa|lake/i.test([t.title, t.summary, t.highlights.join(" ")].join(" ")));
    return placeMatch && styleMatch && budgetMatch && durationMatch && interestMatch;
  }).slice(0, 3);
}
