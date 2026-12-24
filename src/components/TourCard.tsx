import { MapPin, Clock, Star, ArrowUpRight, Compass, CalendarBlank, CheckCircle, Scales } from "@phosphor-icons/react";
import type { Tour } from "../data";

export default function TourCard({ tour, onOpen, comparing = false, onCompare }: { tour:Tour; onOpen:(tour:Tour)=>void; comparing?: boolean; onCompare?: (tour:Tour)=>void }) {
  const stops = tour.location.split(/[·,]/).map(value => value.trim()).filter(Boolean).slice(0,4);
  return <article className="tour-card">
    <button className="tour-image-button" onClick={()=>onOpen(tour)} aria-label={"View "+tour.imageAlt+": "+tour.title}>
      <img className="tour-image" src={tour.image} alt={tour.imageAlt} loading="lazy"/>
      {tour.tag && <span className="image-tag">{tour.tag}</span>}
      <span className="image-arrow"><ArrowUpRight size={19}/></span>
      {onCompare && <span role="presentation" className="tour-compare-control" onClick={event => { event.stopPropagation(); onCompare(tour); }} onKeyDown={event => { if(event.key==="Enter"||event.key===" "){event.preventDefault();event.stopPropagation();onCompare(tour);} }} tabIndex={0} aria-label={comparing ? "Remove from comparison" : "Add to comparison"} aria-pressed={comparing}><Scales/>{comparing ? "Added" : "Compare"}</span>}
      <span className="tour-image-caption"><small>{tour.country} · {tour.category}</small><strong>{tour.title}</strong><em>{tour.duration}</em></span>
    </button>
    <div className="tour-info">
      <div className="tour-meta"><span><MapPin size={14}/>{tour.location}</span><span><Star size={14} weight="fill"/>{tour.rating.toFixed(1)} <small>preview</small></span></div>
      <div className="tour-route-preview" aria-label={"Route overview: "+tour.location}>
        <div className="tour-route-line"><span/><i/><span/><i/><span/>{stops.length>3&&<><i/><span/></>}</div>
        <div className="tour-route-stops">{stops.map((stop,index)=><span key={stop} className={index===0||index===stops.length-1?"route-end":""}>{stop}</span>)}</div>
      </div>
      <div className="tour-card-section-label">JOURNEY HIGHLIGHTS</div>
      <div className="tour-card-highlights">{tour.highlights.slice(0,3).map(item=><span key={item}><CheckCircle weight="fill"/>{item}</span>)}</div>
      <div className="tour-card-departure"><CalendarBlank/><span><small>Departure</small><strong>{tour.departure ?? "Flexible dates · enquire"}</strong></span></div>
      <div className="tour-bottom"><span className="duration"><Clock size={14}/>{tour.duration}</span>
        <span className="tour-price"><strong>₹{tour.price.toLocaleString("en-IN")}</strong><small>/ person · indicative</small></span>
      </div>
      <button className="tour-card-discover" onClick={()=>onOpen(tour)}>View journey details <ArrowUpRight size={15}/></button>
    </div>
  </article>;
}
