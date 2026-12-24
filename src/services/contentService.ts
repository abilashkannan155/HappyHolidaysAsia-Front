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

function isMediaAsset(value: unknown): value is MediaAsset {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.url === "string"
    && typeof value.altText === "string"
    && ["hero", "category", "destination", "tour"].includes(String(value.role));
}

function mergeMedia(remote: unknown): MediaAsset[] {
  if (!Array.isArray(remote)) return demoMedia;
  const valid = remote.filter(isMediaAsset);
  if (!valid.length) return demoMedia;
  const byId = new Map(demoMedia.map(asset => [asset.id, asset]));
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
    && typeof value.image === "string"
    && typeof value.note === "string"
    && typeof value.count === "number";
}

export function getDemoHomeContent(): HomeContent {
  return {
    media: demoMedia,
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
