import { categories as demoCategories, destinations as demoDestinations, demoMedia, tours } from "../data";
import type { MediaAsset, Tour } from "../data";

export type HomeContent = {
  media: MediaAsset[];
  categories: typeof demoCategories;
  destinations: typeof demoDestinations;
  featuredTourIds: string[];
  promotionalTourId?: string;
};

export function getDemoHomeContent(): HomeContent {
  return {
    media: [
      ...demoMedia,
      ...tours.map(tour => ({ id: "tour-" + tour.id, url: tour.image, altText: tour.imageAlt, role: "tour" as const })),
    ],
    categories: demoCategories,
    destinations: demoDestinations,
    featuredTourIds: tours.slice(0, 4).map(tour => tour.id),
    promotionalTourId: tours.find(tour => tour.oldPrice || tour.offerEndsAt)?.id,
  };
}

export async function getHomeContent(_signal?: AbortSignal): Promise<{ content: HomeContent; source: "demo" }> {
  return { content: getDemoHomeContent(), source: "demo" };
}

export function findHomeTour(id: string | undefined): Tour | undefined {
  return id ? tours.find(tour => tour.id === id) : undefined;
}

export type PublicDestination = {
  name: string;
  country: string;
  count: number;
  image: string;
  note: string;
};

export type PublicDestinationGuide = {
  name: string;
  lead: string;
  culture: string;
  food: string;
  heritage: string;
  stay: string;
  gallery: { url: string; alt: string }[];
  history: string;
  tips: string[];
  seasons: { label: string; period: string; detail: string }[];
  essentials: { label: string; value: string }[];
};

export type TourQuery = {
  page: number;
  pageSize: number;
  search?: string;
  category?: string;
  sort?: "recommended" | "price-low" | "price-high" | "rating";
  destination?: string;
};

export type TourPage = {
  items: Tour[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type PublicResult<T> = {
  items: T[];
  source: "demo";
  page?: TourPage;
};

function filterDemoTours(query: TourQuery): TourPage {
  let items = [...tours];
  if (query.search) {
    const term = query.search.toLocaleLowerCase();
    items = items.filter(tour => [tour.title, tour.location, tour.country, tour.summary].join(" ").toLocaleLowerCase().includes(term));
  }
  if (query.category && query.category !== "All journeys") items = items.filter(tour => tour.category === query.category);
  if (query.destination) {
    const destination = query.destination.toLocaleLowerCase();
    items = items.filter(tour => tour.location.toLocaleLowerCase().includes(destination) || tour.country.toLocaleLowerCase() === destination);
  }
  if (query.sort === "price-low") items.sort((a, b) => a.price - b.price);
  else if (query.sort === "price-high") items.sort((a, b) => b.price - a.price);
  else if (query.sort === "rating") items.sort((a, b) => b.rating - a.rating);
  const totalItems = items.length;
  const pageSize = Math.min(48, Math.max(1, query.pageSize));
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(Math.max(1, query.page), totalPages);
  return { items: items.slice((page - 1) * pageSize, page * pageSize), page, pageSize, totalItems, totalPages };
}

/** All public catalogue reads use bundled demo data. No API or network request is made. */
export async function getPublicTours(query: TourQuery, _signal?: AbortSignal): Promise<PublicResult<Tour>> {
  const page = filterDemoTours(query);
  return { items: page.items, page, source: "demo" };
}

export async function getPublicDestinationGuide(_name: string, _signal?: AbortSignal): Promise<PublicDestinationGuide | null> {
  return null;
}

export async function getPublicDestinations(_signal?: AbortSignal): Promise<PublicResult<PublicDestination>> {
  return { items: demoDestinations, source: "demo" };
}

export async function getPublicTourBySlug(slug: string, _signal?: AbortSignal): Promise<{ tour: Tour; source: "demo" } | null> {
  const tour = tours.find(item => item.slug === slug);
  return tour ? { tour, source: "demo" } : null;
}

export type BookingEnquiryInput = {
  name: string;
  email: string;
  phone: string;
  travelDate: string;
  travellers: string;
  adults: string;
  children: string;
  rooms: string;
  roomPreference: string;
  budget: string;
  message: string;
  tourId?: string;
};

export type BookingEnquiryResult = {
  reference: string;
  source: "demo";
};

/** Enquiries are preview-only in this frontend build and are not transmitted or persisted. */
export async function submitPublicBookingEnquiry(_input: BookingEnquiryInput): Promise<BookingEnquiryResult> {
  return { reference: "DEMO-" + Date.now().toString(36).toUpperCase(), source: "demo" };
}
