import { CalendarBlank, Check, Clock, MapPin, Star, UsersThree, ArrowLeft, ShieldCheck } from "@phosphor-icons/react";
import type { Tour } from "../data";
import Countdown from "../components/Countdown";
export default function DetailPage({tour,onBack,onEnquire}:{tour:Tour;onBack:()=>void;onEnquire:()=>void}) {
  return <main className="detail-page page-wrap">
    <button className="back-link" onClick={onBack}><ArrowLeft/> All journeys</button>
    <div className="detail-hero"><img src={tour.image} alt={tour.imageAlt}/><div className="detail-hero-overlay"/><div className="detail-title"><span>{tour.category} · {tour.country}</span><h1>{tour.title}</h1><p><MapPin/> {tour.location} <i/> <Clock/> {tour.duration}</p></div></div>
    <div className="detail-layout"><div className="detail-content">
      <div className="detail-rating"><Star weight="fill"/> {tour.rating.toFixed(1)} <span>({tour.reviewCount} traveller reviews)</span></div>
      <p className="detail-lead">{tour.summary}</p>
      <h2>The journey, day by day</h2><div className="itinerary">{tour.itinerary.map(item=><div key={item.day}><span>{item.day}</span><section><strong>{item.title}</strong><p>{item.detail}</p></section></div>)}</div>
      <h2>What is included</h2><div className="included-grid">{tour.includes.map(x=><span key={x}><Check/>{x}</span>)}</div>
      <h2>Good to know</h2><div className="good-to-know"><ShieldCheck/><p>Our travel team reconfirms operational details and availability before accepting final payment. Policies and inclusions are shared with your quotation.</p></div>
    </div><aside className="booking-panel"><div className="booking-price"><small>Starting from</small><strong>₹{tour.price.toLocaleString("en-IN")}</strong><span>per person</span>{tour.oldPrice&&<del>₹{tour.oldPrice.toLocaleString("en-IN")}</del>}</div>
      {tour.departure&&<div className="departure-box"><CalendarBlank/><span><small>Next departure</small><strong>{tour.departure}</strong></span></div>}
      {tour.offerEndsAt&&<Countdown until={tour.offerEndsAt}/>}
      <button className="btn btn-dark full-btn" onClick={onEnquire}>Enquire about this trip</button><p className="booking-note"><UsersThree/> Speak with a travel specialist before confirming.</p>
    </aside></div>
  </main>;
}
