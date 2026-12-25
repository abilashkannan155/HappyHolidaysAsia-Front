import { useEffect, useState } from "react";
import { CalendarBlank, Check, Clock, MapPin, Star, UsersThree, ArrowLeft, ShieldCheck, Images, ArrowUpRight } from "@phosphor-icons/react";
import type { Tour } from "../data";
import Countdown from "../components/Countdown";
import TourBookingExperience from "../components/TourBookingExperience";
import { getPublicTourBySlug } from "../services/contentService";
import RouteExplorer from "../components/RouteExplorer";
import { getTranslations } from "../i18n";

export default function DetailPage({locale="en",tour,onBack,onEnquire,onPlanWithDisha}:{locale?:string;tour:Tour;onBack:()=>void;onEnquire:(tour:Tour)=>void;onPlanWithDisha:(tour:Tour)=>void}) {
  const t=getTranslations(locale);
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
  if(notFound) return <main className="detail-page page-wrap"><button className="back-link" onClick={onBack}><ArrowLeft/> {t.detailAllJourneys}</button><div className="empty-state"><h2>{t.detailUnavailable}</h2><p>{t.detailUnavailable}.</p><button className="btn btn-dark" onClick={onBack}>{t.detailBrowse}</button></div></main>;
  return <main className="detail-page page-wrap">
    <button className="back-link" onClick={onBack}><ArrowLeft/> All journeys</button>
    <div className="detail-hero"><img src={current.image} alt={current.imageAlt}/><div className="detail-hero-overlay"/><div className="detail-title"><span>{current.category} · {current.country}</span><h1>{current.title}</h1><p><MapPin/> {current.location} <i/> <Clock/> {current.duration}</p></div></div>
    {gallery.length>1&&<section className="detail-gallery" aria-label={t.detailGallery}><div className="detail-gallery-heading"><span><Images/> {t.detailGallery}</span><small>{gallery.length} {t.detailPhotos}</small></div><div className="detail-gallery-grid">{gallery.slice(0,8).map((photo,index)=><img key={photo.url+index} src={photo.url} alt={photo.altText} loading="lazy"/>)}</div></section>}
    <div className="detail-source-note" aria-live="polite">{loading?t.detailRefreshing:source==="demo"?t.detailPreviewSource:t.detailPublishedSource}</div>
    <nav className="journey-detail-nav" aria-label={t.detailJourneyHighlights}><div className="journey-detail-nav-inner"><button onClick={()=>document.getElementById("journey-highlights")?.scrollIntoView({behavior:"smooth"})}>{t.detailHighlights}</button><button onClick={()=>document.getElementById("journey-itinerary")?.scrollIntoView({behavior:"smooth"})}>{t.detailDayByDay}</button><button onClick={()=>document.getElementById("journey-included")?.scrollIntoView({behavior:"smooth"})}>{t.detailIncluded}</button><button onClick={()=>document.getElementById("journey-dates-prices")?.scrollIntoView({behavior:"smooth"})}>{t.detailDatesPrices}</button><button onClick={()=>document.getElementById("journey-policies")?.scrollIntoView({behavior:"smooth"})}>{t.detailPolicies}</button><button onClick={()=>document.getElementById("journey-faqs")?.scrollIntoView({behavior:"smooth"})}>{t.detailFAQs}</button><button onClick={()=>document.getElementById("journey-explore")?.scrollIntoView({behavior:"smooth"})}>{t.detailExploreRoute}</button></div></nav>
    <div className="detail-layout"><div className="detail-content">
      <div className="detail-rating"><Star weight="fill"/> {current.rating.toFixed(1)} <span>{t.detailPreviewRating}</span></div>
      <p className="detail-lead">{current.summary}</p>
      {current.highlights.length>0&&<><h2 id="journey-highlights">{t.detailJourneyHighlights}</h2><div className="detail-highlights">{current.highlights.map(item=><span key={item}><Check/>{item}</span>)}</div></>}
      {current.itinerary.length>0&&<><h2 id="journey-itinerary">{t.detailItineraryTitle}</h2><div className="itinerary">{current.itinerary.map((item,index)=><article className="itinerary-day-card" key={item.day}><div className="itinerary-day-marker"><span>{String(index+1).padStart(2,"0")}</span><i/></div><section><small>{item.day}</small><strong>{item.title}</strong><p>{item.detail}</p><div className="itinerary-day-meta"><span><Clock/> {t.detailDayPlanNote}</span></div></section></article>)}</div></>}
      <div id="journey-explore"><RouteExplorer locations={current.location.split("·")} country={current.country} locale={locale}/></div>
      <section className="detail-transport" aria-labelledby="transport-heading">
        <div className="detail-transport-heading"><div><span className="eyebrow">{t.detailGettingAround}</span><h2 id="transport-heading">{t.detailBetweenPlaces}</h2><p>{t.detailTransportIntro}</p></div><span className="detail-transport-tag">{current.transport?.length ? t.detailRouteOverview : t.detailPlanningOnRequest}</span></div>
        {current.transport?.length ? <div className="detail-transport-list">{current.transport.map((leg,index)=><article className="detail-transport-leg" key={leg.from+leg.to+index}><div className="detail-transport-index">{String(index+1).padStart(2,"0")}</div><div className="detail-transport-route"><span>{leg.from}</span><i/><span>{leg.to}</span></div><div className="detail-transport-facts">{leg.mode&&<span>{leg.mode==="flight"?t.detailModeFlight:leg.mode==="rail"?t.detailModeRail:leg.mode==="boat"?t.detailModeBoat:leg.mode==="motorcycle"?t.detailModeMotorcycle:t.detailModeRoad}</span>}{leg.distance&&<span>{leg.distance}</span>}{leg.duration&&<span>{leg.duration}</span>}</div>{leg.note&&<p>{leg.note}</p>}</article>)}</div> : <div className="detail-transport-pending"><span className="detail-transport-symbol"><MapPin/></span><div><strong>{t.detailTransferConfirmed}</strong><p>{t.detailTransportNote}</p></div></div>}
        <p className="detail-transport-note">{t.detailTransportNote}</p>
      </section>
      <section className="detail-accommodation" aria-labelledby="accommodation-heading">
        <div className="detail-accommodation-heading"><div><span className="eyebrow">{t.detailWhereStay}</span><h2 id="accommodation-heading">{t.detailStayTitle}</h2><p>{t.detailStayIntro}</p></div><span className="detail-accommodation-count">{current.accommodation?.length ? `${current.accommodation.length} ${t.detailStayOptions}` : t.detailStayDetails}</span></div>
        {current.accommodation?.length ? <div className="detail-accommodation-grid">{current.accommodation.map((stay,index)=><article className="detail-stay-card" key={stay.name+index}><img src={stay.image} alt={stay.imageAlt} loading="lazy"/><div className="detail-stay-body"><span className="detail-stay-category">{stay.category}</span><h3>{stay.name}</h3><p className="detail-stay-location"><MapPin/>{stay.location}</p><p>{stay.description}</p><div className="detail-stay-room"><span>{t.detailRoomStyle}</span><strong>{stay.roomType}</strong></div></div></article>)}</div> : <div className="detail-accommodation-pending"><span className="detail-stay-icon"><ShieldCheck/></span><div><strong>{t.detailPropertyQuote}</strong><p>{t.detailAccommodationNote}</p></div></div>}
        <p className="detail-accommodation-note">{t.detailAccommodationNote}</p>
      </section>
      {current.includes.length>0&&<><h2 id="journey-included">{t.detailWhatIncluded}</h2><p className="detail-section-intro">{t.detailIncludedIntro}</p><div className="included-grid">{current.includes.map(x=><span key={x}><Check/>{x}</span>)}</div></>}
      <section className="detail-exclusions" id="journey-policies"><h2>{t.detailAdditional}</h2><p>{t.detailAdditionalIntro}</p><div className="detail-exclusion-list"><span>{t.detailFlights}</span><span>{t.detailVisa}</span><span>{t.detailInsurance}</span><span>{t.detailPersonal}</span><span>{t.detailMeals}</span></div><small>{t.detailExclusionNote}</small></section>
      <h2>{t.detailGoodToKnow}</h2><div className="good-to-know"><ShieldCheck/><p>{t.detailGoodToKnowText}</p></div>
      <section className="journey-faqs" id="journey-faqs"><span className="eyebrow">{t.detailUsefulAnswers}</span><h2>{t.detailFaqTitle}</h2><details><summary>{t.detailFaqPriceQuestion}</summary><p>{t.detailFaqPriceAnswer}</p></details><details><summary>{t.detailFaqDatesQuestion}</summary><p>{t.detailFaqDatesAnswer}</p></details><details><summary>{t.detailFaqCustomQuestion}</summary><p>{t.detailFaqCustomAnswer}</p></details><details><summary>{t.detailFaqEnquiryQuestion}</summary><p>{t.detailFaqEnquiryAnswer}</p></details></section>
    </div><aside className="booking-panel"><div className="booking-price"><small>{t.detailStartingFrom}</small><strong>₹{current.price.toLocaleString("en-IN")}</strong><span>{t.detailPerPerson}</span>{current.oldPrice&&<del>₹{current.oldPrice.toLocaleString("en-IN")}</del>}</div>
      {current.departure&&<div className="departure-box"><CalendarBlank/><span><small>{t.detailNextDeparture}</small><strong>{current.departure}</strong></span></div>}
      {current.offerEndsAt&&<Countdown until={current.offerEndsAt}/>}
      <button className="btn btn-dark full-btn" onClick={()=>onEnquire(current)}>{t.detailEnquire}</button><button className="btn btn-outline full-btn detail-disha-cta" onClick={()=>onPlanWithDisha(current)}>{t.detailPersonalise} <ArrowUpRight/></button><p className="booking-note"><UsersThree/> {t.detailSpecialistNote}</p>
      <p className="detail-price-disclaimer">{t.detailPriceDisclaimer}</p>
    </aside></div>
    <section className="detail-bottom-cta"><div><span className="eyebrow">{t.detailMakeItYours}</span><h2>{t.detailTailoredTitle}</h2><p>{t.detailTailoredIntro}</p></div><button className="btn btn-dark" onClick={()=>onEnquire(current)}>{t.detailAskTailored} <ArrowUpRight/></button></section>
    <div id="journey-dates-prices"><TourBookingExperience tour={current} locale={locale} onEnquire={onEnquire}/></div>
  </main>;
}
