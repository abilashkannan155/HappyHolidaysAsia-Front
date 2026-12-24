import { useEffect, useState } from "react";
import { CalendarBlank, Check, Clock, MapPin, Star, UsersThree, ArrowLeft, ShieldCheck, Images, ArrowUpRight } from "@phosphor-icons/react";
import type { Tour } from "../data";
import Countdown from "../components/Countdown";
import TourBookingExperience from "../components/TourBookingExperience";
import { getPublicTourBySlug } from "../services/contentService";
import RouteExplorer from "../components/RouteExplorer";

export default function DetailPage({tour,onBack,onEnquire,onPlanWithDisha}:{tour:Tour;onBack:()=>void;onEnquire:(tour:Tour)=>void;onPlanWithDisha:(tour:Tour)=>void}) {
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
    <nav className="journey-detail-nav" aria-label="Journey information"><div className="journey-detail-nav-inner"><button onClick={()=>document.getElementById("journey-highlights")?.scrollIntoView({behavior:"smooth"})}>Highlights</button><button onClick={()=>document.getElementById("journey-itinerary")?.scrollIntoView({behavior:"smooth"})}>Day by day</button><button onClick={()=>document.getElementById("journey-included")?.scrollIntoView({behavior:"smooth"})}>Included</button><button onClick={()=>document.getElementById("journey-dates-prices")?.scrollIntoView({behavior:"smooth"})}>Dates & prices</button><button onClick={()=>document.getElementById("journey-policies")?.scrollIntoView({behavior:"smooth"})}>Policies & notes</button><button onClick={()=>document.getElementById("journey-faqs")?.scrollIntoView({behavior:"smooth"})}>FAQs</button><button onClick={()=>document.getElementById("journey-explore")?.scrollIntoView({behavior:"smooth"})}>Explore route</button></div></nav>
    <div className="detail-layout"><div className="detail-content">
      <div className="detail-rating"><Star weight="fill"/> {current.rating.toFixed(1)} <span>Preview rating · sample catalogue data, not verified reviews</span></div>
      <p className="detail-lead">{current.summary}</p>
      {current.highlights.length>0&&<><h2 id="journey-highlights">Journey highlights</h2><div className="detail-highlights">{current.highlights.map(item=><span key={item}><Check/>{item}</span>)}</div></>}
      {current.itinerary.length>0&&<><h2 id="journey-itinerary">The journey, day by day</h2><div className="itinerary">{current.itinerary.map((item,index)=><article className="itinerary-day-card" key={item.day}><div className="itinerary-day-marker"><span>{String(index+1).padStart(2,"0")}</span><i/></div><section><small>{item.day}</small><strong>{item.title}</strong><p>{item.detail}</p><div className="itinerary-day-meta"><span><Clock/> Day plan · subject to final confirmation</span></div></section></article>)}</div></>}
      <div id="journey-explore"><RouteExplorer locations={current.location.split("·")} country={current.country}/></div>
      <section className="detail-transport" aria-labelledby="transport-heading">
        <div className="detail-transport-heading"><div><span className="eyebrow">GETTING AROUND</span><h2 id="transport-heading">The journey between places</h2><p>Understand how each part of the route connects, from arrival to local travel and onward transfers.</p></div><span className="detail-transport-tag">{current.transport?.length ? "Route overview" : "Planning on request"}</span></div>
        {current.transport?.length ? <div className="detail-transport-list">{current.transport.map((leg,index)=><article className="detail-transport-leg" key={leg.from+leg.to+index}><div className="detail-transport-index">{String(index+1).padStart(2,"0")}</div><div className="detail-transport-route"><span>{leg.from}</span><i/><span>{leg.to}</span></div><div className="detail-transport-facts">{leg.mode&&<span>{leg.mode==="flight"?"Flight":leg.mode==="rail"?"Rail":leg.mode==="boat"?"Boat":leg.mode==="motorcycle"?"Motorcycle":"Road transfer"}</span>}{leg.distance&&<span>{leg.distance}</span>}{leg.duration&&<span>{leg.duration}</span>}</div>{leg.note&&<p>{leg.note}</p>}</article>)}</div> : <div className="detail-transport-pending"><span className="detail-transport-symbol"><MapPin/></span><div><strong>Transfer plan confirmed with your itinerary</strong><p>Airport pickup point, intercity transport, local transfers, route distances and journey times will be shared with your quotation once the travel dates and operating arrangements are confirmed.</p></div></div>}
        <p className="detail-transport-note">No live route tracking, transport reservation, distance or journey-time estimate is available in this demo. Any route details shown here must be confirmed for your dates.</p>
      </section>
      <section className="detail-accommodation" aria-labelledby="accommodation-heading">
        <div className="detail-accommodation-heading"><div><span className="eyebrow">WHERE YOU WILL STAY</span><h2 id="accommodation-heading">A comfortable place to pause</h2><p>Accommodation is an important part of the journey. We make the property, room and location details clear before you confirm.</p></div><span className="detail-accommodation-count">{current.accommodation?.length ? `${current.accommodation.length} stay options` : "Stay details"}</span></div>
        {current.accommodation?.length ? <div className="detail-accommodation-grid">{current.accommodation.map((stay,index)=><article className="detail-stay-card" key={stay.name+index}><img src={stay.image} alt={stay.imageAlt} loading="lazy"/><div className="detail-stay-body"><span className="detail-stay-category">{stay.category}</span><h3>{stay.name}</h3><p className="detail-stay-location"><MapPin/>{stay.location}</p><p>{stay.description}</p><div className="detail-stay-room"><span>ROOM STYLE</span><strong>{stay.roomType}</strong></div></div></article>)}</div> : <div className="detail-accommodation-pending"><span className="detail-stay-icon"><ShieldCheck/></span><div><strong>Property details shared with your quotation</strong><p>Hotel or homestay name, category, room type and exact location are confirmed for your travel dates before you proceed. No property has been assigned to this preview.</p></div></div>}
        <p className="detail-accommodation-note">Property photographs and category labels will appear here when confirmed supplier details are available. No hotel partnership or room availability is implied by this preview.</p>
      </section>
      {current.includes.length>0&&<><h2 id="journey-included">What is included</h2><p className="detail-section-intro">The items below are listed in this journey preview. The final written quotation will confirm exact quantities, service levels and conditions.</p><div className="included-grid">{current.includes.map(x=><span key={x}><Check/>{x}</span>)}</div></>}
      <section className="detail-exclusions" id="journey-policies"><h2>What may be additional</h2><p>Items not explicitly listed in the confirmed inclusions should be treated as not included until our team confirms otherwise.</p><div className="detail-exclusion-list"><span>International or domestic flights, unless specified</span><span>Visa fees and travel documentation</span><span>Travel insurance</span><span>Personal expenses, tips and optional activities</span><span>Meals and transfers not listed in the final itinerary</span></div><small>This is a general planning guide, not a definitive exclusion list for this tour. Your written quotation takes precedence.</small></section>
      <h2>Good to know</h2><div className="good-to-know"><ShieldCheck/><p>Our travel team reconfirms operational details and availability before accepting final payment. Policies and inclusions are shared with your quotation.</p></div>
      <section className="journey-faqs" id="journey-faqs"><span className="eyebrow">A FEW USEFUL ANSWERS</span><h2>Frequently asked questions</h2><details><summary>Is the displayed price final?</summary><p>No. It is an indicative demo price. A written quotation confirms dates, group size, supplier costs, taxes and inclusions.</p></details><details><summary>Are the calendar dates confirmed departures?</summary><p>No. Calendar markers are illustrative only. Our team must confirm actual departure schedules and availability.</p></details><details><summary>Can this itinerary be customised?</summary><p>Yes. Use the enquiry action to discuss changes to pace, dates, accommodation preferences and experiences. Any revised plan requires a new written quotation.</p></details><details><summary>Does an enquiry reserve my place?</summary><p>No. An enquiry is a request for information. A booking is only confirmed after written confirmation and completion of the applicable booking process.</p></details></section>
    </div><aside className="booking-panel"><div className="booking-price"><small>Starting from</small><strong>₹{current.price.toLocaleString("en-IN")}</strong><span>per person</span>{current.oldPrice&&<del>₹{current.oldPrice.toLocaleString("en-IN")}</del>}</div>
      {current.departure&&<div className="departure-box"><CalendarBlank/><span><small>Next departure</small><strong>{current.departure}</strong></span></div>}
      {current.offerEndsAt&&<Countdown until={current.offerEndsAt}/>}
      <button className="btn btn-dark full-btn" onClick={()=>onEnquire(current)}>Enquire about this trip</button><button className="btn btn-outline full-btn detail-disha-cta" onClick={()=>onPlanWithDisha(current)}>Personalise with Disha <ArrowUpRight/></button><p className="booking-note"><UsersThree/> Speak with a travel specialist before confirming.</p>
      <p className="detail-price-disclaimer">Displayed price is indicative and subject to confirmation for your dates, group size and inclusions.</p>
    </aside></div>
    <section className="detail-bottom-cta"><div><span className="eyebrow">MAKE IT YOURS</span><h2>Need a different pace or travel date?</h2><p>Tell us what you need. Our team can discuss a tailored version of this journey.</p></div><button className="btn btn-dark" onClick={()=>onEnquire(current)}>Ask about a tailored trip <ArrowUpRight/></button></section>
    <div id="journey-dates-prices"><TourBookingExperience tour={current} onEnquire={onEnquire}/></div>
  </main>;
}
