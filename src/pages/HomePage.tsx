import { ArrowRight, ArrowUpRight, Compass, Heart, ShieldCheck, Sparkle, UsersThree, GlobeHemisphereWest, GraduationCap, HandHeart, Bicycle, Timer, Quotes, CheckCircle, MapPin } from "@phosphor-icons/react";
import { categories, destinations, demoMedia, tours, translations } from "../data";
import TourCard from "../components/TourCard";
import Countdown from "../components/Countdown";
import type { Tour } from "../data";

export default function HomePage({ locale, onNavigate, onTour }: { locale:string; onNavigate:(view:string)=>void; onTour:(tour:Tour)=>void }) {
  const t=translations[locale]??translations.en;
  const hero=demoMedia.find(m=>m.id==="hero-01")!;
  const featured=tours.slice(0,4);
  return <main>
    <section className="hero">
      <div className="hero-photo" style={{backgroundImage:"linear-gradient(90deg,rgba(9,28,22,.76) 0%,rgba(9,28,22,.42) 48%,rgba(9,28,22,.08) 100%),url('"+hero.url+"')"}} role="img" aria-label={hero.altText}/>
      <div className="hero-content page-wrap">
        <span className="hero-kicker"><span/> YOUR NEXT STORY STARTS HERE</span>
        <h1>{t.headline}</h1><p>{t.subhead}</p>
        <div className="hero-actions"><button className="btn btn-coral" onClick={()=>onNavigate("tours")}>{t.discover}<ArrowUpRight size={18}/></button><button className="btn btn-glass" onClick={()=>onNavigate("custom")}>{t.plan}<ArrowRight size={17}/></button></div>
      </div>
      <div className="hero-bottom page-wrap"><span><Compass/> Thoughtfully planned. Personally experienced.</span><span>INDIA · ASIA · BEYOND</span></div>
    </section>
    <section className="search-section page-wrap">
      <div className="search-box">
        <div className="search-intro"><span className="search-icon"><Compass size={22}/></span><div><strong>Find your next journey</strong><small>Tell us what you are dreaming of.</small></div></div>
        <button className="search-field" onClick={()=>onNavigate("tours")}><MapPin/><span><small>DESTINATION</small>Anywhere in the world</span><ArrowUpRight/></button>
        <button className="search-field" onClick={()=>onNavigate("categories")}><GlobeHemisphereWest/><span><small>TRAVEL STYLE</small>Find your kind of trip</span><ArrowUpRight/></button>
        <button className="btn btn-dark search-submit" onClick={()=>onNavigate("tours")}>Explore <ArrowRight/></button>
      </div>
    </section>
    <section className="section page-wrap category-section">
      <div className="section-heading"><div><span className="eyebrow">MADE FOR THE WAY YOU TRAVEL</span><h2>{t.categories}</h2><p>From a few days away to a journey you have imagined for years.</p></div><button className="text-link" onClick={()=>onNavigate("categories")}>{t.viewAll}<ArrowUpRight/></button></div>
      <div className="category-grid">
        {categories.map((cat,i)=>{const asset=demoMedia.find(m=>m.id===cat.mediaId)!;return <button className={"category-tile tile-"+i} key={cat.name} onClick={()=>onNavigate("category:"+cat.name)}>
          <img src={asset.url} alt={asset.altText} loading="lazy"/><span className="category-shade"/><span className="category-copy"><strong>{cat.name}</strong><small>{cat.description}</small></span><span className="category-arrow"><ArrowUpRight/></span>
        </button>;})}
      </div>
    </section>
    <section className="section featured-section">
      <div className="page-wrap">
        <div className="section-heading"><div><span className="eyebrow">A FEW GOOD PLACES TO START</span><h2>{t.popular}</h2><p>Journeys selected for the moments they make possible.</p></div><button className="text-link" onClick={()=>onNavigate("tours")}>{t.viewAll}<ArrowUpRight/></button></div>
        <div className="tour-grid">{featured.map(tour=><TourCard key={tour.id} tour={tour} onOpen={onTour}/>)}</div>
      </div>
    </section>
    <section className="offer-feature page-wrap">
      <div className="offer-image"><img src="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85" alt="Kyoto streets and traditional architecture" loading="lazy"/></div>
      <div className="offer-copy"><span className="eyebrow">A LITTLE MORE REASON TO GO</span><h2>Some journeys are too good to leave for later.</h2><p>Enjoy a limited-time saving on selected departures. Dates, seats and offer terms are always clear before you book.</p>
        <div className="offer-price"><strong>Japan, a thousand little details</strong><div><b>₹1,28,000</b><del>₹1,39,000</del><small>per person</small></div></div>
        <Countdown until={tours[3].offerEndsAt!} label="Offer ends in"/><button className="btn btn-dark" onClick={()=>onTour(tours[3])}>Explore this journey <ArrowUpRight/></button>
      </div>
    </section>
    <section className="section page-wrap destination-section">
      <div className="section-heading"><div><span className="eyebrow">PLACES THAT STAY WITH YOU</span><h2>Find a place that feels like yours.</h2><p>Start with a destination. We will help with the rest.</p></div><button className="text-link" onClick={()=>onNavigate("destinations")}>All destinations <ArrowUpRight/></button></div>
      <div className="destination-grid">{destinations.map((d,i)=><button className={"destination-card destination-"+i} key={d.name} onClick={()=>onNavigate("destination:"+d.name)}><img src={d.image} alt={d.name} loading="lazy"/><span className="destination-gradient"/><span className="destination-copy"><small>{d.country} · {d.count} journeys</small><strong>{d.name}</strong><em>{d.note}</em></span><ArrowUpRight className="destination-arrow"/></button>)}</div>
    </section>
    <section className="why-section">
      <div className="page-wrap why-inner"><div className="why-head"><span className="eyebrow">THE GOOD TRAVEL PROMISE</span><h2>{t.why}</h2><p>Good travel is thoughtful from the first conversation to the journey home.</p></div>
        <div className="promise-list">
          <div><span><Heart/></span><section><strong>People before itineraries</strong><p>Real conversations shape journeys that fit the people taking them.</p></section></div>
          <div><span><ShieldCheck/></span><section><strong>Details taken care of</strong><p>Clear information, reliable coordination and support at every step.</p></section></div>
          <div><span><Sparkle/></span><section><strong>Room for the unexpected</strong><p>Well-planned journeys still leave space for discovery and delight.</p></section></div>
        </div>
      </div>
    </section>
    <section className="partner-banner page-wrap">
      <div className="partner-art"><img src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=85" alt="Travel journal and world map" loading="lazy"/><div className="partner-stamp"><HandHeart size={28}/><strong>Share<br/>the joy</strong></div></div>
      <div className="partner-copy"><span className="eyebrow">GOOD TRIPS TRAVEL BY WORD OF MOUTH</span><h2>{t.partner}</h2><p>Know someone planning a holiday? Recommend a Happy Holidays Asia journey. When an eligible booking is completed, you can receive a referral reward.</p><div className="partner-points"><span><CheckCircle/> No joining fee</span><span><CheckCircle/> Simple sharing links</span><span><CheckCircle/> Clear reward rules</span></div><button className="btn btn-dark" onClick={()=>onNavigate("partner")}>Explore the partner program <ArrowUpRight/></button></div>
    </section>
    <section className="newsletter-section"><div className="page-wrap newsletter-inner"><div><span className="eyebrow">NOTES FROM SOMEWHERE</span><h2>{t.newsletter}</h2><p>Destination ideas, new departures and thoughtful offers. No noise.</p></div><form onSubmit={e=>{e.preventDefault();alert("Thanks for subscribing. Connect the newsletter API to enable delivery.");}}><input type="email" required placeholder="Your email address" aria-label="Your email address"/><button className="btn btn-coral" type="submit">Keep me inspired <ArrowRight/></button><small>By subscribing, you agree to receive travel updates. Unsubscribe anytime.</small></form></div></section>
  </main>;
}
