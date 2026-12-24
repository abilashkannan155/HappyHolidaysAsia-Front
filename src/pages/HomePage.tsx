import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Compass, Heart, ShieldCheck, Sparkle, GlobeHemisphereWest, HandHeart, CheckCircle, MapPin } from "@phosphor-icons/react";
import { demoMedia, tours, translations } from "../data";
import TourCard from "../components/TourCard";
import Countdown from "../components/Countdown";
import type { Tour } from "../data";
import { findHomeTour, getDemoHomeContent, getHomeContent } from "../services/contentService";

export default function HomePage({ locale, onNavigate, onTour }: { locale: string; onNavigate: (view: string) => void; onTour: (tour: Tour) => void }) {
  const t = translations[locale] ?? translations.en;
  const [homeContent, setHomeContent] = useState(getDemoHomeContent);
  useEffect(() => {
    const controller = new AbortController();
    getHomeContent(controller.signal).then(result => setHomeContent(result.content)).catch(() => undefined);
    return () => controller.abort();
  }, []);
  const mediaFor = (id: string) => homeContent.media.find(media => media.id === id) ?? demoMedia.find(media => media.id === id);
  const hero = mediaFor("hero-01")!;
  const featured = homeContent.featuredTourIds.map(findHomeTour).filter((tour): tour is Tour => Boolean(tour));
  const promotion = findHomeTour(homeContent.promotionalTourId) ?? tours.find(tour => tour.oldPrice || tour.offerEndsAt) ?? tours[0];

  return (
    <main>
      <section className="hero">
        <div className="hero-photo" style={{ backgroundImage: "linear-gradient(90deg,rgba(9,28,22,.76) 0%,rgba(9,28,22,.42) 48%,rgba(9,28,22,.08) 100%),url('" + hero.url + "')" }} role="img" aria-label={hero.altText} />
        <div className="hero-content page-wrap">
          <span className="hero-kicker"><span /> YOUR NEXT STORY STARTS HERE</span>
          <h1>{t.headline}</h1><p>{t.subhead}</p>
          <div className="hero-actions"><button className="btn btn-coral" onClick={() => onNavigate("tours")}>{t.discover}<ArrowUpRight size={18} /></button><button className="btn btn-glass" onClick={() => onNavigate("custom")}>{t.plan}<ArrowRight size={17} /></button></div>
        </div>
        <div className="hero-bottom page-wrap"><span><Compass /> Thoughtfully planned. Personally experienced.</span><span>INDIA · ASIA · BEYOND</span></div>
      </section>

      <section className="search-section page-wrap">
        <div className="search-box">
          <div className="search-intro"><span className="search-icon"><Compass size={22} /></span><div><strong>Find your next journey</strong><small>Tell us what you are dreaming of.</small></div></div>
          <button className="search-field" onClick={() => onNavigate("tours")}><MapPin /><span><small>DESTINATION</small>Anywhere in the world</span><ArrowUpRight /></button>
          <button className="search-field" onClick={() => onNavigate("categories")}><GlobeHemisphereWest /><span><small>TRAVEL STYLE</small>Find your kind of trip</span><ArrowUpRight /></button>
          <button className="btn btn-dark search-submit" onClick={() => onNavigate("tours")}>Explore <ArrowRight /></button>
        </div>
      </section>

      <section className="trust-strip page-wrap" aria-label="Our travel approach">
        <div><span className="trust-icon">✦</span><p><strong>Thoughtfully planned</strong><small>Journeys shaped around real people</small></p></div>
        <div><span className="trust-icon">⌖</span><p><strong>Clear from the start</strong><small>Helpful details before you enquire</small></p></div>
        <div><span className="trust-icon">♡</span><p><strong>Human support</strong><small>A team to help at every step</small></p></div>
        <div><span className="trust-icon">↗</span><p><strong>Your kind of travel</strong><small>Group, family or made just for you</small></p></div>
      </section>

      <section className="section page-wrap category-section">
        <div className="section-heading"><div><span className="eyebrow">MADE FOR THE WAY YOU TRAVEL</span><h2>{t.categories}</h2><p>From a few days away to a journey you have imagined for years.</p></div><button className="text-link" onClick={() => onNavigate("categories")}>{t.viewAll}<ArrowUpRight /></button></div>
        <div className="category-grid">
          {homeContent.categories.map((category, index) => {
            const asset = mediaFor(category.mediaId) ?? demoMedia[1];
            return <button className={"category-tile tile-" + index} key={category.name} onClick={() => onNavigate("category:" + category.name)}>
              <img src={asset.url} alt={asset.altText} loading="lazy" /><span className="category-shade" />
              <span className="category-copy"><strong>{category.name}</strong><small>{category.description}</small></span><span className="category-arrow"><ArrowUpRight /></span>
            </button>;
          })}
        </div>
      </section>

      <section className="section featured-section">
        <div className="page-wrap">
          <div className="section-heading"><div><span className="eyebrow">A FEW GOOD PLACES TO START</span><h2>{t.popular}</h2><p>Journeys selected for the moments they make possible.</p></div><button className="text-link" onClick={() => onNavigate("tours")}>{t.viewAll}<ArrowUpRight /></button></div>
          <div className="tour-grid">{featured.map(tour => <TourCard key={tour.id} tour={tour} onOpen={onTour} />)}</div>
        </div>
      </section>

      <section className="offer-feature page-wrap">
        <div className="offer-image"><img src={promotion.image} alt={promotion.imageAlt} loading="lazy" /></div>
        <div className="offer-copy"><span className="eyebrow">A LITTLE MORE REASON TO GO</span><h2>Some journeys are too good to leave for later.</h2><p>Enjoy a limited-time saving on selected departures. Dates, seats and offer terms are always clear before you book.</p>
          <div className="offer-price"><strong>{promotion.title}</strong><div><b>₹{promotion.price.toLocaleString("en-IN")}</b>{promotion.oldPrice && <del>₹{tours[3].oldPrice.toLocaleString("en-IN")}</del>}<small>per person</small></div></div>
          {promotion.offerEndsAt && <Countdown until={tours[3].offerEndsAt} label="Offer ends in" />}
          <button className="btn btn-dark" onClick={() => onTour(promotion)}>Explore this journey <ArrowUpRight /></button>
        </div>
      </section>

      <section className="section page-wrap destination-section">
        <div className="section-heading"><div><span className="eyebrow">PLACES THAT STAY WITH YOU</span><h2>Find a place that feels like yours.</h2><p>Start with a destination. We will help with the rest.</p></div><button className="text-link" onClick={() => onNavigate("destinations")}>All destinations <ArrowUpRight /></button></div>
        <div className="destination-grid">{homeContent.destinations.map((destination, index) => <button className={"destination-card destination-" + index} key={destination.name} onClick={() => onNavigate("destination:" + destination.name)}><img src={destination.image} alt={destination.name} loading="lazy" /><span className="destination-gradient" /><span className="destination-copy"><small>{destination.country} · {destination.count} journeys</small><strong>{destination.name}</strong><em>{destination.note}</em></span><ArrowUpRight className="destination-arrow" /></button>)}</div>
      </section>

      <section className="why-section">
        <div className="page-wrap why-inner"><div className="why-head"><span className="eyebrow">THE GOOD TRAVEL PROMISE</span><h2>{t.why}</h2><p>Good travel is thoughtful from the first conversation to the journey home.</p></div>
          <div className="promise-list"><div><span><Heart /></span><section><strong>People before itineraries</strong><p>Real conversations shape journeys that fit the people taking them.</p></section></div><div><span><ShieldCheck /></span><section><strong>Details taken care of</strong><p>Clear information, reliable coordination and support at every step.</p></section></div><div><span><Sparkle /></span><section><strong>Room for the unexpected</strong><p>Well-planned journeys still leave space for discovery and delight.</p></section></div></div>
        </div>
      </section>

      <section className="partner-banner page-wrap">
        <div className="partner-art"><img src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=85" alt="Travel journal and world map" loading="lazy" /><div className="partner-stamp"><HandHeart size={28} /><strong>Share<br />the joy</strong></div></div>
        <div className="partner-copy"><span className="eyebrow">GOOD TRIPS TRAVEL BY WORD OF MOUTH</span><h2>{t.partner}</h2><p>Know someone planning a holiday? Recommend a Happy Holidays Asia journey. When an eligible booking is completed, you can receive a referral reward.</p><div className="partner-points"><span><CheckCircle /> No joining fee</span><span><CheckCircle /> Simple sharing links</span><span><CheckCircle /> Clear reward rules</span></div><button className="btn btn-dark" onClick={() => onNavigate("partner")}>Explore the partner program <ArrowUpRight /></button></div>
      </section>

      <section className="newsletter-section"><div className="page-wrap newsletter-inner"><div><span className="eyebrow">NOTES FROM SOMEWHERE</span><h2>{t.newsletter}</h2><p>Destination ideas, new departures and thoughtful offers. No noise.</p></div><form onSubmit={event => { event.preventDefault(); window.alert("Newsletter preview only. Connect the subscription API before launch."); }}><input type="email" required placeholder="Your email address" aria-label="Your email address" /><button className="btn btn-coral" type="submit">Keep me inspired <ArrowRight /></button><small>Subscription delivery becomes active when the newsletter service is configured.</small></form></div></section>
    </main>
  );
}
