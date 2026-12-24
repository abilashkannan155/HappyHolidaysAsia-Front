import { MapPin, Clock, Star, ArrowUpRight, Compass, CalendarBlank, CheckCircle, Scales } from "@phosphor-icons/react";
import type { Tour } from "../data";
import { getTranslations } from "../i18n";

export default function TourCard({ tour, locale = "en", onOpen, comparing = false, onCompare }: { tour:Tour; locale?: string; onOpen:(tour:Tour)=>void; comparing?: boolean; onCompare?: (tour:Tour)=>void }) {
  const t = getTranslations(locale);
  const stops = tour.location.split(/[·,]/).map(value => value.trim()).filter(Boolean).slice(0,4);
  return <article className="tour-card">
    <button className="tour-image-button" onClick={()=>onOpen(tour)}>
      <img className="tour-image" src={tour.image} alt={tour.imageAlt} loading="lazy"/>
      {tour.tag && <span className="image-tag">{tour.tag}</span>}
      <span className="image-arrow"><ArrowUpRight size={19}/></span>
      {onCompare && <span role="presentation" className="tour-compare-control" onClick={event => { event.stopPropagation(); onCompare(tour); }} onKeyDown={event => { if(event.key==="Enter"||event.key===" "){event.preventDefault();event.stopPropagation();onCompare(tour);} }} tabIndex={0} aria-label={comparing ? t.tourCardRemoveCompare : t.tourCardAddCompare} aria-pressed={comparing}><Scales/>{comparing ? t.tourCardAdded : t.tourCardCompare}</span>}
      <span className="tour-image-caption"><small>{tour.country} · {tour.category}</small><strong>{tour.title}</strong><em>{tour.duration}</em></span>
    </button>
    <div className="tour-info">
      <div className="tour-meta"><span><MapPin size={14}/>{tour.location}</span><span><Star size={14} weight="fill"/>{tour.rating.toFixed(1)} <small>{t.tourCardPreview}</small></span></div>
      <div className="tour-route-preview" aria-label={t.tourCardRouteOverview+": "+tour.location}>
        <div className="tour-route-line"><span/><i/><span/><i/><span/>{stops.length>3&&<><i/><span/></>}</div>
        <div className="tour-route-stops">{stops.map((stop,index)=><span key={stop} className={index===0||index===stops.length-1?"route-end":""}>{stop}</span>)}</div>
      </div>
      <div className="tour-card-section-label">{t.tourCardHighlights}</div>
      <div className="tour-card-highlights">{tour.highlights.slice(0,3).map(item=><span key={item}><CheckCircle weight="fill"/>{item}</span>)}</div>
      <div className="tour-card-departure"><CalendarBlank/><span><small>{t.tourCardDeparture}</small><strong>{tour.departure ?? t.tourCardFlexibleDatesEnquire}</strong></span></div>
      <div className="tour-bottom"><span className="duration"><Clock size={14}/>{tour.duration}</span>
        <span className="tour-price"><strong>₹{tour.price.toLocaleString("en-IN")}</strong><small>{t.detailPerPerson} · {t.tourCardIndicative}</small></span>
      </div>
      <button className="tour-card-discover" onClick={()=>onOpen(tour)}>{t.tourCardViewDetails} <ArrowUpRight size={15}/></button>
    </div>
  </article>;
}
