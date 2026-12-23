import { MapPin, Clock, Star, ArrowUpRight, Timer } from "@phosphor-icons/react";
import type { Tour } from "../data";
export default function TourCard({ tour, onOpen }: { tour:Tour; onOpen:(tour:Tour)=>void }) {
  const hasOffer = tour.oldPrice && tour.offerEndsAt && new Date(tour.offerEndsAt).getTime() > Date.now();
  return <article className="tour-card">
    <button className="tour-image-button" onClick={()=>onOpen(tour)} aria-label={"View "+tour.title}>
      <img className="tour-image" src={tour.image} alt={tour.imageAlt} loading="lazy"/>
      {tour.tag && <span className="image-tag">{tour.tag}</span>}
      <span className="image-arrow"><ArrowUpRight size={19}/></span>
    </button>
    <div className="tour-info">
      <div className="tour-meta"><span><MapPin size={14}/>{tour.location}</span><span><Star size={14} weight="fill"/>{tour.rating.toFixed(1)} ({tour.reviewCount})</span></div>
      <button className="tour-title" onClick={()=>onOpen(tour)}>{tour.title}</button>
      <div className="tour-bottom"><span className="duration"><Clock size={14}/>{tour.duration}</span>
        <span className="tour-price">{hasOffer && <del>₹{tour.oldPrice?.toLocaleString("en-IN")}</del>}<strong>₹{tour.price.toLocaleString("en-IN")}</strong><small>/ person</small></span>
      </div>
      {hasOffer && <div className="offer-line"><Timer size={13}/> Offer ending soon</div>}
    </div>
  </article>;
}
