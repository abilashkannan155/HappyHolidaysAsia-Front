import { useEffect, useState } from "react";
import { MagnifyingGlass, SlidersHorizontal, X, ArrowLeft, ArrowRight, Scales, CheckCircle } from "@phosphor-icons/react";
import { categories, type Tour, type TourCategory } from "../data";
import TourCard from "../components/TourCard";
import { getPublicTours, type TourPage } from "../services/contentService";
import { getTranslations } from "../i18n";

export default function ToursPage({ locale, onTour, category, initialQuery = "", initialTraveller = "Couples & friends", initialWhen = "Any time" }: { locale: string; onTour: (tour: Tour) => void; category?: string; initialQuery?: string; initialTraveller?: string; initialWhen?: string }) {
  const t = getTranslations(locale);
  const categoryLabels: Record<string,string> = {"All journeys":t.toursAllJourneys,"Culture & food":t.tripPlannerStyleCulture,"Nature & outdoors":t.tripPlannerStyleNature,"Rest & recharge":t.tripPlannerStyleRest,"Adventure":t.tripPlannerStyleAdventure};
  const travellerLabels: Record<string,string> = {"Couples & friends":t.toursCouplesFriends,"Solo traveller":t.toursSolo,"Family":t.toursFamily,"Group / institution":t.toursGroup};
  const periodLabels: Record<string,string> = {"Any time":t.toursAnyTime,"Next 3 months":t.toursNextThreeMonths,"Apr – Jun":t.toursAprJun,"Jul – Sep":t.toursJulSep,"Oct – Dec":t.toursOctDec};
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
    { label: t.toursRoute, value: (tour: Tour) => tour.location },
    { label: t.toursDuration, value: (tour: Tour) => tour.duration },
    { label: t.toursTravelStyle, value: (tour: Tour) => categoryLabels[tour.category] ?? tour.category },
    { label: t.toursDeparture, value: (tour: Tour) => tour.departure ?? t.toursFlexibleEnquire },
    { label: t.toursStartingPrice, value: (tour: Tour) => `₹${tour.price.toLocaleString("en-IN")} ${t.detailPerPerson}` },
    { label: t.toursHighlights, value: (tour: Tour) => tour.highlights.join(" · ") },
    { label: t.toursIncluded, value: (tour: Tour) => tour.includes.join(" · ") }
  ];

  return (
    <main className="inner-page page-wrap">
      <div className="page-intro"><span className="eyebrow">{t.toursEyebrow}</span><h1>{category ? (categoryLabels[category] ?? category) : t.toursDefaultTitle}</h1><p>{t.toursIntro}</p>{(initialQuery || initialWhen !== "Any time" || initialTraveller !== "Couples & friends") && <p className="search-context">{t.toursSearchContext} · {initialQuery || t.toursAllDestinations} · {travellerLabels[initialTraveller] ?? initialTraveller} · {periodLabels[initialWhen] ?? initialWhen}</p>}</div>
      <div className="catalog-toolbar">
        <label className="catalog-search"><MagnifyingGlass /><input value={query} onChange={event => changeQuery(event.target.value)} placeholder={t.toursSearchPlaceholder} aria-label={t.toursSearchLabel}/>{query && <button type="button" onClick={() => changeQuery("")} aria-label={t.toursClearSearch}><X /></button>}</label>
        <label className="sort-control"><SlidersHorizontal /><select value={sort} onChange={event => changeSort(event.target.value as typeof sort)} aria-label={t.toursSortLabel}><option value="recommended">{t.toursRecommended}</option><option value="price-low">{t.toursPriceLow}</option><option value="price-high">{t.toursPriceHigh}</option><option value="rating">{t.toursTopRated}</option></select></label>
      </div>
      <div className="catalog-secondary-filters">
        <label>{t.toursTravellingAs} <select value={travellerFilter} onChange={event => setTravellerFilter(event.target.value)}><option value="Couples & friends">{t.toursCouplesFriends}</option><option value="Solo traveller">{t.toursSolo}</option><option value="Family">{t.toursFamily}</option><option value="Group / institution">{t.toursGroup}</option></select></label>
        <label>{t.toursTravelPeriod} <select value={whenFilter} onChange={event => setWhenFilter(event.target.value)}><option value="Any time">{t.toursAnyTime}</option><option value="Next 3 months">{t.toursNextThreeMonths}</option><option value="Apr – Jun">{t.toursAprJun}</option><option value="Jul – Sep">{t.toursJulSep}</option><option value="Oct – Dec">{t.toursOctDec}</option></select></label>
      </div>
      <div className="filter-chips" aria-label={t.toursCategoryFilter}>
        <button type="button" className={selected === "All journeys" ? "active" : ""} aria-pressed={selected === "All journeys"} onClick={() => changeCategory("All journeys")}>{t.toursAllJourneys}</button>
        {categories.map(item => <button type="button" key={item.name} className={selected === item.name ? "active" : ""} aria-pressed={selected === item.name} onClick={() => changeCategory(item.name)}>{categoryLabels[item.name] ?? item.name}</button>)}
      </div>
      <div className="result-count" aria-live="polite">{loading ? t.toursFinding : `${visibleItems.length} ${t.toursMatches}`}{!loading && source === "demo" && <span> · {t.toursPreview}</span>}{!loading && whenFilter !== "Any time" && <span> · {t.toursDepartureFilterApplied}</span>}</div>
      {failed ? <div className="empty-state" role="alert"><h3>{t.toursLoadError}</h3><p>{t.toursRetry}</p><button className="btn btn-dark" onClick={() => setRetry(current => current + 1)}>{t.toursTryAgain}</button></div>
      : loading ? <div className="catalog-loading" role="status" aria-label="Loading journeys"><span/><span/><span/></div>
      : visibleItems.length ? <>
        <div className="tour-grid catalog-grid">{visibleItems.map(tour => <TourCard key={tour.id} locale={locale} tour={tour} onOpen={onTour} comparing={compareIds.includes(tour.id)} onCompare={toggleCompare} />)}</div>
        {compareIds.length > 0 && <div className="tour-compare-dock"><div><Scales/><span><strong>{compareIds.length} {t.toursCompareSelected}</strong><small>{t.toursCompareDescription}</small></span></div><button type="button" className="btn btn-dark" disabled={compareIds.length < 2 || comparedTours.length < 2} onClick={() => setShowComparison(true)}>{t.toursCompareButton}</button><button type="button" className="tour-compare-clear" onClick={() => {setCompareIds([]);setShowComparison(false);}}>{t.toursClear}</button></div>}
        {showComparison && comparedTours.length >= 2 && <section className="tour-comparison-panel" aria-label={t.toursComparisonTitle}><div className="tour-comparison-heading"><div><span className="eyebrow">{t.toursComparisonEyebrow}</span><h2>{t.toursComparisonTitle}</h2></div><button type="button" onClick={() => setShowComparison(false)} aria-label="Close comparison"><X/></button></div><div className="tour-comparison-scroll"><table><thead><tr><th scope="col">{t.toursCompare}</th>{comparedTours.map(tour=><th scope="col" key={tour.id}><strong>{tour.title}</strong><small>{tour.country}</small><button type="button" onClick={()=>onTour(tour)}>{t.toursView}</button></th>)}</tr></thead><tbody>{compareRows.map(row=><tr key={row.label}><th scope="row">{row.label}</th>{comparedTours.map(tour=><td key={tour.id}>{row.value(tour)}</td>)}</tr>)}</tbody></table></div><p className="tour-comparison-note"><CheckCircle/> {t.toursComparisonNote}</p></section>}
        {result.totalPages > 1 && <nav className="catalog-pagination" aria-label={t.toursPage+" "+t.toursPrevious+" "+t.toursNext}>
          <button type="button" disabled={page <= 1 || loading} onClick={() => { setPage(current => Math.max(1, current - 1)); window.scrollTo({top:0,behavior:"smooth"}); }}><ArrowLeft/> {t.toursPrevious}</button>
          <span>{t.toursPage} <strong>{result.page}</strong> {t.toursOf} <strong>{result.totalPages}</strong></span>
          <button type="button" disabled={page >= result.totalPages || loading} onClick={() => { setPage(current => Math.min(result.totalPages, current + 1)); window.scrollTo({top:0,behavior:"smooth"}); }}>{t.toursNext} <ArrowRight/></button>
        </nav>}
      </> : <div className="empty-state"><MagnifyingGlass size={34} /><h3>{t.toursNoResults}</h3><p>{t.toursNoResultsHelp}</p><button className="btn btn-dark" onClick={() => { changeQuery(""); changeCategory("All journeys"); setWhenFilter("Any time"); setTravellerFilter("Couples & friends"); }}>{t.toursClearFilters}</button></div>}
    </main>
  );
}
