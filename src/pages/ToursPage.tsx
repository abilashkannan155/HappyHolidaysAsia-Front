import { useMemo, useState } from "react";
import { MagnifyingGlass, SlidersHorizontal, X } from "@phosphor-icons/react";
import { tours, categories } from "../data";
import TourCard from "../components/TourCard";
import type { Tour, TourCategory } from "../data";
export default function ToursPage({onTour,category}:{onTour:(tour:Tour)=>void;category?:string}) {
  const [query,setQuery]=useState("");const [selected,setSelected]=useState(category??"All journeys");const [sort,setSort]=useState("recommended");
  const filtered=useMemo(()=>tours.filter(t=>(selected==="All journeys"||t.category===selected)&&[t.title,t.location,t.country,t.summary].join(" ").toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==="price-low"?a.price-b.price:sort==="price-high"?b.price-a.price:sort==="rating"?b.rating-a.rating:0),[query,selected,sort]);
  return <main className="inner-page page-wrap">
    <div className="page-intro"><span className="eyebrow">THE WORLD, WELL ARRANGED</span><h1>{category??"Find your next journey."}</h1><p>Explore thoughtfully planned holidays, independent travel and journeys made for every kind of traveller.</p></div>
    <div className="catalog-toolbar"><label className="catalog-search"><MagnifyingGlass/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search destinations, experiences or trips..."/>{query&&<button onClick={()=>setQuery("")} aria-label="Clear search"><X/></button>}</label><label className="sort-control"><SlidersHorizontal/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label></div>
    <div className="filter-chips"><button className={selected==="All journeys"?"active":""} onClick={()=>setSelected("All journeys")}>All journeys</button>{categories.map(c=><button key={c.name} className={selected===c.name?"active":""} onClick={()=>setSelected(c.name)}>{c.name}</button>)}</div>
    <div className="result-count">{filtered.length} journeys to explore</div>
    {filtered.length?<div className="tour-grid catalog-grid">{filtered.map(t=><TourCard key={t.id} tour={t} onOpen={onTour}/>)}</div>:<div className="empty-state"><MagnifyingGlass size={34}/><h3>No journeys found</h3><p>Try a different destination or category.</p><button className="btn btn-dark" onClick={()=>{setQuery("");setSelected("All journeys");}}>Clear filters</button></div>}
  </main>;
}
