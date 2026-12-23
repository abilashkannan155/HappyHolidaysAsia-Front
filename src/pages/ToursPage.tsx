import { useMemo, useState } from "react";
import { MagnifyingGlass, SlidersHorizontal, X } from "@phosphor-icons/react";
import { tours, categories, type Tour, type TourCategory } from "../data";
import TourCard from "../components/TourCard";

export default function ToursPage({ onTour, category }: { onTour: (tour: Tour) => void; category?: string }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(category ?? "All journeys");
  const [sort, setSort] = useState("recommended");

  const filtered = useMemo(() => tours
    .filter(tour => (selected === "All journeys" || tour.category === selected)
      && [tour.title, tour.location, tour.country, tour.summary].join(" ").toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === "price-low" ? a.price - b.price
      : sort === "price-high" ? b.price - a.price
      : sort === "rating" ? b.rating - a.rating : 0), [query, selected, sort]);

  const chooseCategory = (value: string) => setSelected(value);

  return (
    <main className="inner-page page-wrap">
      <div className="page-intro"><span className="eyebrow">THE WORLD, WELL ARRANGED</span><h1>{category ?? "Find your next journey."}</h1><p>Explore thoughtfully planned holidays, independent travel and journeys made for every kind of traveller.</p></div>
      <div className="catalog-toolbar">
        <label className="catalog-search"><MagnifyingGlass /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search destinations, experiences or trips..." />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X /></button>}</label>
        <label className="sort-control"><SlidersHorizontal /><select value={sort} onChange={event => setSort(event.target.value)}><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label>
      </div>
      <div className="filter-chips" aria-label="Filter by travel category">
        <button className={selected === "All journeys" ? "active" : ""} onClick={() => chooseCategory("All journeys")}>All journeys</button>
        {categories.map(item => <button key={item.name} className={selected === item.name ? "active" : ""} onClick={() => chooseCategory(item.name)}>{item.name}</button>)}
      </div>
      <div className="result-count" aria-live="polite">{filtered.length} journeys to explore</div>
      {filtered.length ? <div className="tour-grid catalog-grid">{filtered.map(tour => <TourCard key={tour.id} tour={tour} onOpen={onTour} />)}</div> : <div className="empty-state"><MagnifyingGlass size={34} /><h3>No journeys found</h3><p>Try a different destination or category.</p><button className="btn btn-dark" onClick={() => { setQuery(""); setSelected("All journeys"); }}>Clear filters</button></div>}
    </main>
  );
}
