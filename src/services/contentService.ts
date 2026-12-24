import { categories as demoCategories, destinations as demoDestinations, demoMedia, tours } from "../data";
import type { MediaAsset, Tour } from "../data";

export type HomeContent = {
  media: MediaAsset[];
  categories: typeof demoCategories;
  destinations: typeof demoDestinations;
  featuredTourIds: string[];
  promotionalTourId?: string;
};

type HomeContentResponse = Partial<HomeContent>;

const apiBase = (import.meta.env.VITE_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");
const homeContentUrl = `${apiBase}/api/public/content/home`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

function isMediaAsset(value: unknown): value is MediaAsset {
  return isRecord(value)
    && typeof value.id === "string"
    && isHttpsUrl(value.url)
    && typeof value.altText === "string"
    && (value.videoUrl === undefined || isHttpsUrl(value.videoUrl))
    && (value.posterUrl === undefined || isHttpsUrl(value.posterUrl))
    && ["hero", "category", "destination", "tour"].includes(String(value.role));
}

function mergeMedia(remote: unknown): MediaAsset[] {
  if (!Array.isArray(remote)) return getDemoHomeContent().media;
  const valid = remote.filter(isMediaAsset);
  if (!valid.length) return getDemoHomeContent().media;
  const byId = new Map(getDemoHomeContent().media.map(asset => [asset.id, asset]));
  valid.forEach(asset => byId.set(asset.id, asset));
  return [...byId.values()];
}

function isCategory(value: unknown): value is (typeof demoCategories)[number] {
  return isRecord(value)
    && typeof value.name === "string"
    && typeof value.description === "string"
    && typeof value.mediaId === "string";
}

function isDestination(value: unknown): value is (typeof demoDestinations)[number] {
  return isRecord(value)
    && typeof value.name === "string"
    && typeof value.country === "string"
    && isHttpsUrl(value.image)
    && typeof value.note === "string"
    && typeof value.count === "number";
}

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

export async function getHomeContent(signal?: AbortSignal): Promise<{ content: HomeContent; source: "api" | "demo" }> {
  const fallback = getDemoHomeContent();
  try {
    const response = await fetch(homeContentUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    });
    if (!response.ok) return { content: fallback, source: "demo" };

    const payload: unknown = await response.json();
    if (!isRecord(payload)) return { content: fallback, source: "demo" };
    const data = (isRecord(payload.data) ? payload.data : payload) as HomeContentResponse;

    const media = mergeMedia(data.media);
    const nextCategories = Array.isArray(data.categories) ? data.categories.filter(isCategory) : fallback.categories;
    const nextDestinations = Array.isArray(data.destinations) ? data.destinations.filter(isDestination) : fallback.destinations;
    const knownTourIds = new Set(tours.map(tour => tour.id));
    const featuredTourIds = Array.isArray(data.featuredTourIds)
      ? data.featuredTourIds.filter((id): id is string => typeof id === "string" && knownTourIds.has(id))
      : fallback.featuredTourIds;
    const promotionalTourId = typeof data.promotionalTourId === "string" && knownTourIds.has(data.promotionalTourId)
      ? data.promotionalTourId
      : fallback.promotionalTourId;

    return {
      content: {
        media,
        categories: nextCategories.length ? nextCategories : fallback.categories,
        destinations: nextDestinations.length ? nextDestinations : fallback.destinations,
        featuredTourIds: featuredTourIds.length ? featuredTourIds : fallback.featuredTourIds,
        promotionalTourId,
      },
      source: "api",
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return { content: fallback, source: "demo" };
  }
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
  source: "api" | "demo";
  page?: TourPage;
};

function isTour(value: unknown): value is Tour {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.slug === "string"
    && typeof value.title === "string"
    && typeof value.location === "string"
    && typeof value.country === "string"
    && typeof value.category === "string"
    && typeof value.duration === "string"
    && typeof value.price === "number"
    && typeof value.image === "string"
    && typeof value.imageAlt === "string"
    && typeof value.summary === "string"
    && Array.isArray(value.highlights) && value.highlights.every(item => typeof item === "string")
    && Array.isArray(value.itinerary) && value.itinerary.every(item => isRecord(item) && typeof item.day === "string" && typeof item.title === "string" && typeof item.detail === "string")
    && Array.isArray(value.includes) && value.includes.every(item => typeof item === "string")
    && (value.gallery === undefined || (Array.isArray(value.gallery) && value.gallery.every(item => isRecord(item) && isHttpsUrl(item.url) && typeof item.altText === "string")));
}

function isPublicDestination(value: unknown): value is PublicDestination {
  return isRecord(value)
    && typeof value.name === "string"
    && typeof value.country === "string"
    && typeof value.count === "number"
    && typeof value.image === "string"
    && typeof value.note === "string";
}

function isGuideText(value: unknown, maxLength = 1600): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;
}

function isPublicDestinationGuide(value: unknown): value is PublicDestinationGuide {
  return isRecord(value)
    && isGuideText(value.name, 100)
    && isGuideText(value.lead)
    && isGuideText(value.culture)
    && isGuideText(value.food)
    && isGuideText(value.heritage)
    && isGuideText(value.stay)
    && isGuideText(value.history, 2400)
    && Array.isArray(value.gallery) && value.gallery.length >= 1 && value.gallery.length <= 8
    && value.gallery.every(photo => isRecord(photo) && isHttpsUrl(photo.url) && isGuideText(photo.alt, 180))
    && Array.isArray(value.tips) && value.tips.length >= 1 && value.tips.length <= 12
    && value.tips.every(tip => isGuideText(tip, 500))
    && Array.isArray(value.seasons) && value.seasons.length >= 1 && value.seasons.length <= 8
    && value.seasons.every(item => isRecord(item) && isGuideText(item.label, 80) && isGuideText(item.period, 120) && isGuideText(item.detail, 700))
    && Array.isArray(value.essentials) && value.essentials.length >= 1 && value.essentials.length <= 12
    && value.essentials.every(item => isRecord(item) && isGuideText(item.label, 80) && isGuideText(item.value, 700));
}

function endpoint(path: string) {
  return `${apiBase}${path}`;
}

function readTourPage(payload: unknown, query: TourQuery): TourPage | null {
  if (!isRecord(payload)) return null;
  const data = isRecord(payload.data) ? payload.data : payload;
  if (!isRecord(data) || !Array.isArray(data.items)) return null;
  const items = data.items.filter(isTour);
  const page = typeof data.page === "number" ? data.page : query.page;
  const pageSize = typeof data.pageSize === "number" ? data.pageSize : query.pageSize;
  const totalItems = typeof data.totalItems === "number" ? data.totalItems : items.length;
  const totalPages = typeof data.totalPages === "number" ? data.totalPages : Math.ceil(totalItems / Math.max(1, pageSize));
  return { items, page, pageSize, totalItems, totalPages };
}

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
  if (query.sort === "price-low") items.sort((a,b)=>a.price-b.price);
  else if (query.sort === "price-high") items.sort((a,b)=>b.price-a.price);
  else if (query.sort === "rating") items.sort((a,b)=>b.rating-a.rating);
  const totalItems = items.length;
  const pageSize = Math.min(48, Math.max(1, query.pageSize));
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(Math.max(1, query.page), totalPages);
  return { items: items.slice((page-1)*pageSize, page*pageSize), page, pageSize, totalItems, totalPages };
}

export async function getPublicTours(query: TourQuery, signal?: AbortSignal): Promise<PublicResult<Tour>> {
  const params = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sort: query.sort ?? "recommended",
  });
  if (query.search) params.set("search", query.search);
  if (query.category && query.category !== "All journeys") params.set("category", query.category);
  if (query.destination) params.set("destination", query.destination);
  try {
    const response = await fetch(`${endpoint("/api/public/tours")}?${params.toString()}`, {
      headers: { Accept: "application/json" }, signal,
    });
    if (!response.ok) return { items: filterDemoTours(query).items, page: filterDemoTours(query), source: "demo" };
    const payload: unknown = await response.json();
    const result = readTourPage(payload, query);
    if (!result) return { items: filterDemoTours(query).items, page: filterDemoTours(query), source: "demo" };
    return { items: result.items, page: result, source: "api" };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    const page = filterDemoTours(query);
    return { items: page.items, page, source: "demo" };
  }
}

export async function getPublicDestinationGuide(name: string, signal?: AbortSignal): Promise<PublicDestinationGuide | null> {
  if (!apiBase || !name.trim()) return null;
  try {
    const response = await fetch(endpoint(`/api/public/destinations/${encodeURIComponent(name.trim())}/guide`), {
      headers: { Accept: "application/json" },
      signal,
    });
    if (!response.ok) return null;
    const payload: unknown = await response.json();
    const data = isRecord(payload) && isRecord(payload.data) ? payload.data : payload;
    if (!isPublicDestinationGuide(data) || data.name.toLocaleLowerCase() !== name.trim().toLocaleLowerCase()) return null;
    return data;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return null;
  }
}

export async function getPublicDestinations(signal?: AbortSignal): Promise<PublicResult<PublicDestination>> {
  try {
    const response = await fetch(endpoint("/api/public/destinations"), {
      headers: { Accept: "application/json" }, signal,
    });
    if (!response.ok) return { items: demoDestinations, source: "demo" };
    const payload: unknown = await response.json();
    const data = isRecord(payload) && isRecord(payload.data) ? payload.data : payload;
    const list = Array.isArray(data) ? data : isRecord(data) ? data.items : null;
    if (!Array.isArray(list)) return { items: demoDestinations, source: "demo" };
    const items = list.filter(isPublicDestination);
    return { items: items.length ? items : demoDestinations, source: "api" };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return { items: demoDestinations, source: "demo" };
  }
}

export async function getPublicTourBySlug(slug: string, signal?: AbortSignal): Promise<{ tour: Tour; source: "api" | "demo" } | null> {
  const fallback = tours.find(item => item.slug === slug);
  try {
    const response = await fetch(endpoint(`/api/public/tours/${encodeURIComponent(slug)}`), {
      headers: { Accept: "application/json" }, signal,
    });
    if (!response.ok) return fallback ? { tour: fallback, source: "demo" } : null;
    const payload: unknown = await response.json();
    const data = isRecord(payload) && isRecord(payload.data) ? payload.data : payload;
    if (isTour(data) && data.slug === slug) return { tour: data, source: "api" };
    return fallback ? { tour: fallback, source: "demo" } : null;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return fallback ? { tour: fallback, source: "demo" } : null;
  }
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
  reference?: string;
  source: "api" | "demo";
};

export async function submitPublicBookingEnquiry(input: BookingEnquiryInput): Promise<BookingEnquiryResult> {
  if (!apiBase) {
    const reference = "DEMO-" + Date.now().toString(36).toUpperCase();
    return { reference, source: "demo" };
  }
  const response = await fetch(endpoint("/api/public/booking-enquiries"), {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      ...input,
      travellers: Number(input.travellers),
      source: "website",
    }),
  });

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const data = isRecord(payload) && isRecord(payload.data) ? payload.data : payload;
    const message = isRecord(data) && typeof data.message === "string"
      ? data.message
      : "We could not submit your enquiry. Please try again.";
    throw new Error(message);
  }

  const data = isRecord(payload) && isRecord(payload.data) ? payload.data : payload;
  return {
    reference: isRecord(data) && typeof data.reference === "string" ? data.reference : undefined,
    source: "api",
  };
}
