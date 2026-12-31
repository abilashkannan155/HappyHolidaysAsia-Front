export type ResolvedRoute = { view: string; tourSlug?: string };

const staticPaths: Record<string,string> = {
  "/": "home",
  "/admin": "admin",
  // Retired editorial URLs redirect to the homepage; the Stories section was removed.
  "/journal": "home",
  "/gallery": "home",
  "/journeys": "tours",
  "/destinations": "destinations",
  "/trip-planner": "trip-planner",
  "/holiday-matchmaker": "matchmaker",
  "/experiences": "categories",
  "/plan-a-trip": "custom",
  "/fit": "fit-request",
  "/college-trips": "college-request",
  "/school-tours": "school-request",
  "/pilgrimage": "pilgrimage-request",
  "/group-trips": "strangers-request",
  "/bike-tours": "bike-request",
  "/offers": "offers",
  "/account": "customer-login",
  "/partner/sign-in": "partner-login",
  "/partners": "partner",
  "/portal": "portal",
  "/about": "about",
  "/contact": "contact",
  "/corporate-travel": "corporate",
  "/educational-travel": "education",
  "/privacy": "privacy",
  "/terms": "terms",
};

// Keep the first registered path as the canonical path for each view.
// Retired aliases such as /journal and /gallery must never replace /.
const viewPaths: Record<string,string> = Object.entries(staticPaths).reduce<Record<string,string>>(
  (paths, [path, view]) => {
    if (!(view in paths)) paths[view] = path;
    return paths;
  },
  {},
);

function decodeSegment(value: string): string {
  try { return decodeURIComponent(value); } catch { return value; }
}

export function resolveRoute(pathname: string, search = ""): ResolvedRoute {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/journey/")) return { view: "tours", tourSlug: decodeSegment(path.slice("/journey/".length)) };
  if (path.startsWith("/destination/")) return { view: "destination:" + decodeSegment(path.slice("/destination/".length)) };
  if (path.startsWith("/experience/")) return { view: "category:" + decodeSegment(path.slice("/experience/".length)) };
  if (path === "/journeys") {
    const destination = new URLSearchParams(search).get("destination");
    return { view: destination ? "tours:" + destination : "tours" };
  }
  return { view: staticPaths[path] ?? "not-found" };
}

export function pathForView(view: string): string {
  if (view.startsWith("category:")) return "/experience/" + encodeURIComponent(view.slice("category:".length));
  if (view.startsWith("destination:")) return "/destination/" + encodeURIComponent(view.slice("destination:".length));
  if (view.startsWith("tours:")) return "/journeys?destination=" + encodeURIComponent(view.slice("tours:".length));
  return viewPaths[view] ?? "/";
}

export function pathForTour(slug: string): string {
  return "/journey/" + encodeURIComponent(slug);
}
