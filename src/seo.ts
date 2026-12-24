import { pathForTour, pathForView } from "./routing";

export type PageMetadata = { title: string; description: string; type: "website" | "article" };

const pages: Record<string, PageMetadata> = {
  home: { title: "Happy Holidays Asia | Thoughtful journeys, made personal", description: "Discover thoughtfully planned holidays, meaningful group journeys and tailor-made trips with Happy Holidays Asia.", type: "website" },
  tours: { title: "Explore Journeys | Happy Holidays Asia", description: "Browse curated holidays, group departures and flexible travel ideas. Confirm dates, inclusions and prices with our travel team.", type: "website" },
  destinations: { title: "Explore Destinations | Happy Holidays Asia", description: "Discover places across Asia through local culture, food, landscapes, stories and thoughtfully planned journeys.", type: "website" },
  categories: { title: "Travel Experiences | Happy Holidays Asia", description: "Explore cultural, culinary, heritage, nature, adventure, wellness and community-led travel experiences.", type: "website" },
  "trip-planner": { title: "Trip Planner | Happy Holidays Asia", description: "Shape a trip around your destinations, travel dates, group size, interests and budget.", type: "website" },
  matchmaker: { title: "Holiday Matchmaker | Happy Holidays Asia", description: "Find sample journeys that fit your travel style, interests, group and preferred pace.", type: "website" },
  offers: { title: "Travel Offers | Happy Holidays Asia", description: "Explore current sample travel offers. Confirm eligibility, availability, terms and final prices before booking.", type: "website" },
  journal: { title: "Travel Journal | Happy Holidays Asia", description: "Read travel stories and destination inspiration from the Happy Holidays Asia editorial preview.", type: "article" },
  "travel-history": { title: "The Story of Travel | Happy Holidays Asia", description: "Explore selected milestones in the human story of travel, migration, exchange and discovery.", type: "article" },
  gallery: { title: "Travel Gallery | Happy Holidays Asia", description: "Explore destination imagery and visual inspiration from the Happy Holidays Asia travel collection.", type: "website" },
  custom: { title: "Plan a Custom Trip | Happy Holidays Asia", description: "Tell our travel specialists about your dates, group, interests and budget to start shaping a personal itinerary.", type: "website" },
  contact: { title: "Contact Happy Holidays Asia", description: "Talk to Happy Holidays Asia about holiday packages, custom trips, group journeys and travel enquiries.", type: "website" },
  about: { title: "About Happy Holidays Asia", description: "Learn about the thoughtful travel planning approach behind Happy Holidays Asia.", type: "website" },
  partner: { title: "Travel Referral Partners | Happy Holidays Asia", description: "Explore the Happy Holidays Asia community referral partner programme and request information.", type: "website" },
  portal: { title: "Traveller & Partner Portal | Happy Holidays Asia", description: "Access the traveller and partner portal preview for Happy Holidays Asia.", type: "website" },
  admin: { title: "Content Studio Preview | Happy Holidays Asia", description: "Preview the Happy Holidays Asia content workspace. Administrative actions require production authentication.", type: "website" },
};

export function getPageMetadata(view: string, tourTitle?: string): PageMetadata {
  if (tourTitle) return { title: tourTitle + " | Happy Holidays Asia", description: "Explore the sample itinerary, highlights and inclusions for " + tourTitle + ". Confirm final availability, terms and pricing with our travel team.", type: "website" };
  if (view.startsWith("destination:")) {
    const destination = view.slice("destination:".length);
    return { title: destination + " Travel Guide | Happy Holidays Asia", description: "Discover " + destination + " through local culture, food, heritage, seasonal planning notes, experiences and sample journeys.", type: "website" };
  }
  if (view.startsWith("category:")) {
    const category = view.slice("category:".length);
    return { title: category + " Travel Experiences | Happy Holidays Asia", description: "Explore " + category.toLowerCase() + " ideas, sample journeys and planning guidance with Happy Holidays Asia.", type: "website" };
  }
  if (view.startsWith("tours:")) {
    const destination = view.slice("tours:".length);
    return { title: "Journeys in " + destination + " | Happy Holidays Asia", description: "Browse sample holidays and group journeys in " + destination + ". Confirm live availability, inclusions and final pricing before booking.", type: "website" };
  }
  return pages[view] ?? pages.home;
}

export function canonicalPath(view: string, tourSlug?: string): string {
  return tourSlug ? pathForTour(tourSlug) : pathForView(view);
}
