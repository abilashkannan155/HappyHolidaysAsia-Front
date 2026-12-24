import { useEffect, useState } from "react";
import { CalendarBlank, Check, Clock, MapPin, Star, UsersThree, ArrowLeft, ShieldCheck, Images, ArrowUpRight } from "@phosphor-icons/react";
import type { Tour } from "../data";
import Countdown from "../components/Countdown";
import TourBookingExperience from "../components/TourBookingExperience";
import { getPublicTourBySlug } from "../services/contentService";

export default function DetailPage({tour,onBack,onEnquire}:{tour:Tour;onBack:()=>void;onEnquire:(tour:Tour)=>void}) {
  const [current,setCurrent]=useState(tour);
  const [source,setSource]=useState<"api"|"demo">("demo");
  const [loading,setLoading]=useState(true);
  const [notFound,setNotFound]=useState(false);
  const gallery=current.gallery?.length ? current.gallery : [{url:current.image,altText:current.imageAlt}];
  useEffect(()=>{
    const controller=new AbortController();
    setCurrent(tour);
    setLoading(true);
    setNotFound(false);
    getPublicTourBySlug(tour.slug,controller.signal)
      .then(result=>{
        if(!controller.signal.aborted){
          if(result){setCurrent(result.tour);setSource(result.source);}
          else setNotFound(true);
        }
      })
      .catch(()=>{if(!controller.signal.aborted)setNotFound(true);})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[tour.slug]);
  if(notFound) return <main className="detail-page page-wrap"><button className="back-link" onClick={onBack}><ArrowLeft/> All journeys</button><div className="empty-state"><h2>This journey is no longer available</h2><p>It may have been unpublished or moved. Browse the current catalogue for other journeys.</p><button className="btn btn-dark" onClick={onBack}>Browse journeys</button></div></main>;
  return <main className="detail-page page-wrap">
    <button className="back-link" onClick={onBack}><ArrowLeft/> All journeys</button>
    <div className="detail-hero"><img src={current.image} alt={current.imageAlt}/><div className="detail-hero-overlay"/><div className="detail-title"><span>{current.category} · {current.country}</span><h1>{current.title}</h1><p><MapPin/> {current.location} <i/> <Clock/> {current.duration}</p></div></div>
    {gallery.length>1&&<section className="detail-gallery" aria-label="Journey photo gallery"><div className="detail-gallery-heading"><span><Images/> Journey gallery</span><small>{gallery.length} photos</small></div><div className="detail-gallery-grid">{gallery.slice(0,8).map((photo,index)=><img key={photo.url+index} src={photo.url} alt={photo.altText} loading="lazy"/>)}</div></section>}
    <div className="detail-source-note" aria-live="polite">{loading?"Refreshing journey details…":source==="demo"?"Preview journey · Details and prices require confirmation":"Published journey details"}</div>
    <div className="detail-layout"><div className="detail-content">
      <div className="detail-rating"><Star weight="fill"/> {current.rating.toFixed(1)} <span>Preview rating · sample catalogue data, not verified reviews</span></div>
      <p className="detail-lead">{current.summary}</p>
      {current.highlights.length>0&&<><h2>Journey highlights</h2><div className="detail-highlights">{current.highlights.map(item=><span key={item}><Check/>{item}</span>)}</div></>}
      {current.itinerary.length>0&&<><h2>The journey, day by day</h2><div className="itinerary">{current.itinerary.map(item=><div key={item.day}><span>{item.day}</span><section><strong>{item.title}</strong><p>{item.detail}</p></section></div>)}</div></>}
      {current.includes.length>0&&<><h2>What is included</h2><div className="included-grid">{current.includes.map(x=><span key={x}><Check/>{x}</span>)}</div></>}
      <h2>Good to know</h2><div className="good-to-know"><ShieldCheck/><p>Our travel team reconfirms operational details and availability before accepting final payment. Policies and inclusions are shared with your quotation.</p></div>
    </div><aside className="booking-panel"><div className="booking-price"><small>Starting from</small><strong>₹{current.price.toLocaleString("en-IN")}</strong><span>per person</span>{current.oldPrice&&<del>₹{current.oldPrice.toLocaleString("en-IN")}</del>}</div>
      {current.departure&&<div className="departure-box"><CalendarBlank/><span><small>Next departure</small><strong>{current.departure}</strong></span></div>}
      {current.offerEndsAt&&<Countdown until={current.offerEndsAt}/>}
      <button className="btn btn-dark full-btn" onClick={()=>onEnquire(current)}>Enquire about this trip</button><p className="booking-note"><UsersThree/> Speak with a travel specialist before confirming.</p>
      <p className="detail-price-disclaimer">Displayed price is indicative and subject to confirmation for your dates, group size and inclusions.</p>
    </aside></div>
    <section className="detail-bottom-cta"><div><span className="eyebrow">MAKE IT YOURS</span><h2>Need a different pace or travel date?</h2><p>Tell us what you need. Our team can discuss a tailored version of this journey.</p></div><button className="btn btn-dark" onClick={()=>onEnquire(current)}>Ask about a tailored trip <ArrowUpRight/></button></section>
    <TourBookingExperience tour={current} onEnquire={onEnquire}/>
  </main>;
}
