import { useEffect, useState } from "react";
import { MagnifyingGlass, SlidersHorizontal, X, ArrowLeft, ArrowRight, Scales, CheckCircle } from "@phosphor-icons/react";
import { categories, type Tour, type TourCategory } from "../data";
import TourCard from "../components/TourCard";
import { getPublicTours, type TourPage } from "../services/contentService";

export default function ToursPage({ onTour, category, initialQuery = "", initialTraveller = "Couples & friends", initialWhen = "Any time" }: { onTour: (tour: Tour) => void; category?: string; initialQuery?: string; initialTraveller?: string; initialWhen?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [selected, setSelected] = useState(category ?? "All journeys");
  const [sort, setSort] = useState<"recommended" | "price-low" | "price-high" | "rating">("recommended");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<TourPage>({ items: [], page: 1, pageSize: 9, totalItems: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [travellerFilter, setTravellerFilter] = useState(initialTraveller);
  const [whenFilter, setWhenFilter] = useState(initialWhen);
  const [source, setSource] = useState<"api" | "demo">("demo");
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    getPublicTours({ page, pageSize: 9, search: query.trim(), category: selected as TourCategory | "All journeys", sort }, controller.signal)
      .then(response => {
        if (!controller.signal.aborted && response.page) {
          setResult(response.page);
          setSource(response.source);
          setFailed(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, query, selected, sort, retry]);

  const periodMatches = (tour: Tour) => {
    if (whenFilter === "Any time") return true;
    if (!tour.departure) return false;
    const parsed = new Date(tour.departure);
    if (Number.isNaN(parsed.getTime())) return false;
    const month = parsed.getMonth();
    if (whenFilter === "Apr – Jun") return month >= 3 && month <= 5;
    if (whenFilter === "Jul – Sep") return month >= 6 && month <= 8;
    if (whenFilter === "Oct – Dec") return month >= 9 && month <= 11;
    if (whenFilter === "Next 3 months") {
      const now = new Date();
      const candidate = new Date(parsed);
      if (candidate < now) candidate.setFullYear(now.getFullYear() + 1);
      const limit = new Date(now); limit.setMonth(limit.getMonth() + 3);
      return candidate >= now && candidate <= limit;
    }
    return true;
  };
  const travellerMatches = (tour: Tour) => travellerFilter !== "Group / institution" || ["College IV", "School tours", "Strangers trips"].includes(tour.category);
  const visibleItems = result.items.filter(tour => periodMatches(tour) && travellerMatches(tour));
  const resetPage = () => setPage(1);
  const changeCategory = (value: string) => { setSelected(value); resetPage(); };
  const changeQuery = (value: string) => { setQuery(value); resetPage(); };
  const changeSort = (value: typeof sort) => { setSort(value); resetPage(); };
  const toggleCompare = (tour: Tour) => setCompareIds(current => current.includes(tour.id) ? current.filter(id => id !== tour.id) : current.length < 3 ? [...current, tour.id] : current);
  const comparedTours = compareIds.map(id => result.items.find(tour => tour.id === id)).filter((tour): tour is Tour => Boolean(tour));
  const compareRows = [
    { label: "Route", value: (tour: Tour) => tour.location },
    { label: "Duration", value: (tour: Tour) => tour.duration },
    { label: "Travel style", value: (tour: Tour) => tour.category },
    { label: "Departure", value: (tour: Tour) => tour.departure ?? "Flexible · enquire" },
    { label: "Starting price", value: (tour: Tour) => `₹${tour.price.toLocaleString("en-IN")} / person` },
    { label: "Highlights", value: (tour: Tour) => tour.highlights.join(" · ") },
    { label: "Included", value: (tour: Tour) => tour.includes.join(" · ") }
  ];

  return (
    <main className="inner-page page-wrap">
      <div className="page-intro"><span className="eyebrow">THE WORLD, WELL ARRANGED</span><h1>{category ?? "Find your next journey."}</h1><p>Explore thoughtfully planned holidays, independent travel and journeys made for every kind of traveller.</p>{(initialQuery || initialWhen !== "Any time" || initialTraveller !== "Couples & friends") && <p className="search-context">Your search · {initialQuery || "All destinations"} · {initialTraveller} · {initialWhen}</p>}</div>
      <div className="catalog-toolbar">
        <label className="catalog-search"><MagnifyingGlass /><input value={query} onChange={event => changeQuery(event.target.value)} placeholder="Search destinations, experiences or trips..." aria-label="Search journeys"/>{query && <button type="button" onClick={() => changeQuery("")} aria-label="Clear search"><X /></button>}</label>
        <label className="sort-control"><SlidersHorizontal /><select value={sort} onChange={event => changeSort(event.target.value as typeof sort)} aria-label="Sort journeys"><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label>
      </div>
      <div className="catalog-secondary-filters">
        <label>Travelling as <select value={travellerFilter} onChange={event => setTravellerFilter(event.target.value)}><option>Couples & friends</option><option>Solo traveller</option><option>Family</option><option>Group / institution</option></select></label>
        <label>Travel period <select value={whenFilter} onChange={event => setWhenFilter(event.target.value)}><option>Any time</option><option>Next 3 months</option><option>Apr – Jun</option><option>Jul – Sep</option><option>Oct – Dec</option></select></label>
      </div>
      <div className="filter-chips" aria-label="Filter by travel category">
        <button type="button" className={selected === "All journeys" ? "active" : ""} aria-pressed={selected === "All journeys"} onClick={() => changeCategory("All journeys")}>All journeys</button>
        {categories.map(item => <button type="button" key={item.name} className={selected === item.name ? "active" : ""} aria-pressed={selected === item.name} onClick={() => changeCategory(item.name)}>{item.name}</button>)}
      </div>
      <div className="result-count" aria-live="polite">{loading ? "Finding journeys…" : `${visibleItems.length} journeys match your search`}{!loading && source === "demo" && <span> · Preview catalogue</span>}{!loading && whenFilter !== "Any time" && <span> · Departure period applied to demo listings</span>}</div>
      {failed ? <div className="empty-state" role="alert"><h3>We could not load journeys</h3><p>Please try again. Your search filters will be kept.</p><button className="btn btn-dark" onClick={() => setRetry(current => current + 1)}>Try again</button></div>
      : loading ? <div className="catalog-loading" role="status" aria-label="Loading journeys"><span/><span/><span/></div>
      : visibleItems.length ? <>
        <div className="tour-grid catalog-grid">{visibleItems.map(tour => <TourCard key={tour.id} tour={tour} onOpen={onTour} comparing={compareIds.includes(tour.id)} onCompare={toggleCompare} />)}</div>
        {compareIds.length > 0 && <div className="tour-compare-dock"><div><Scales/><span><strong>{compareIds.length} of 3 journeys selected</strong><small>Compare routes, inclusions and indicative prices side by side.</small></span></div><button type="button" className="btn btn-dark" disabled={compareIds.length < 2 || comparedTours.length < 2} onClick={() => setShowComparison(true)}>Compare journeys</button><button type="button" className="tour-compare-clear" onClick={() => {setCompareIds([]);setShowComparison(false);}}>Clear</button></div>}
        {showComparison && comparedTours.length >= 2 && <section className="tour-comparison-panel" aria-label="Tour comparison"><div className="tour-comparison-heading"><div><span className="eyebrow">MAKE AN INFORMED CHOICE</span><h2>Compare your journeys.</h2></div><button type="button" onClick={() => setShowComparison(false)} aria-label="Close comparison"><X/></button></div><div className="tour-comparison-scroll"><table><thead><tr><th scope="col">Compare</th>{comparedTours.map(tour=><th scope="col" key={tour.id}><strong>{tour.title}</strong><small>{tour.country}</small><button type="button" onClick={()=>onTour(tour)}>View journey</button></th>)}</tr></thead><tbody>{compareRows.map(row=><tr key={row.label}><th scope="row">{row.label}</th>{comparedTours.map(tour=><td key={tour.id}>{row.value(tour)}</td>)}</tr>)}</tbody></table></div><p className="tour-comparison-note"><CheckCircle/> Comparison uses current demo catalogue information. Supplier-confirmed accommodation, exact dates, final inclusions, taxes and availability will be provided in a written quotation.</p></section>}
        {result.totalPages > 1 && <nav className="catalog-pagination" aria-label="Journey result pages">
          <button type="button" disabled={page <= 1 || loading} onClick={() => { setPage(current => Math.max(1, current - 1)); window.scrollTo({top:0,behavior:"smooth"}); }}><ArrowLeft/> Previous</button>
          <span>Page <strong>{result.page}</strong> of <strong>{result.totalPages}</strong></span>
          <button type="button" disabled={page >= result.totalPages || loading} onClick={() => { setPage(current => Math.min(result.totalPages, current + 1)); window.scrollTo({top:0,behavior:"smooth"}); }}>Next <ArrowRight/></button>
        </nav>}
      </> : <div className="empty-state"><MagnifyingGlass size={34} /><h3>No journeys found</h3><p>Try another destination or adjust your travel period and traveller type.</p><button className="btn btn-dark" onClick={() => { changeQuery(""); changeCategory("All journeys"); setWhenFilter("Any time"); setTravellerFilter("Couples & friends"); }}>Clear filters</button></div>}
    </main>
  );
}
