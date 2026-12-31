import { useEffect, useState, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Compass, Heart, ShieldCheck, Sparkle, GlobeHemisphereWest, HandHeart, CheckCircle, MapPin, CalendarBlank, Users } from "@phosphor-icons/react";
import { demoMedia, tours } from "../data";
import { getTranslations } from "../i18n";
import JourneyCarousel from "../components/JourneyCarousel";
import CustomerExperienceSuite from "../components/CustomerExperienceSuite";
import WorldDestinationExplorer from "../components/WorldDestinationExplorer";

import Countdown from "../components/Countdown";
import type { Tour } from "../data";
const UserCircleIcon = () => <Users size={19}/>;
const CalendarIcon = () => <CalendarBlank size={19}/>;
import { findHomeTour, getDemoHomeContent, getHomeContent } from "../services/contentService";
import { getPublishedHomepage, type HomepageDocument, type HomepageSection } from "../services/homepageCmsService";

type HeroSettings = {
  heroTitle: string;
  heroAccent: string;
  heroKicker: string;
  heroSeason: string;
  heroDescription: string;
  heroCta: string;
  heroStampTop: string;
  heroStampNumber: string;
  heroStampBottom: string;
  heroImageUrl: string;
  heroOverlayColor: string;
  heroAccentColor: string;
  heroButtonColor: string;
  tickerTitle: string;
  tickerSubtitle: string;
  tickerSpeed: number;
  tickerEnabled: boolean;
  heroVisible: boolean;
};


function cmsString(value: unknown, fallback = ""): string { return typeof value === "string" ? value : fallback; }

function PublishedCmsSection({ section, onNavigate, onTour }: { section: HomepageSection; onNavigate: (view: string) => void; onTour: (tour: Tour) => void }) {
  const content = section.content;
  const layout = section.layout;
  const style = section.style;
  const heading = cmsString(content.heading, cmsString(content.title));
  const eyebrow = cmsString(content.eyebrow);
  const body = cmsString(content.body, cmsString(content.description));
  const imageUrl = cmsString(content.imageUrl);
  const imageAlt = cmsString(content.imageAlt, heading || "Homepage feature");
  const ctaLabel = cmsString(content.ctaLabel, cmsString(content.cta));
  const ctaView = cmsString(content.ctaView, "tours");
  const backgroundColor = cmsString(style.backgroundColor, "transparent");
  const textColor = cmsString(style.textColor, "inherit");
  const accentColor = cmsString(style.accentColor, "#245f98");
  const maxWidth = cmsString(layout.width) === "full" ? "100%" : "1180px";
  const items = Array.isArray(content.items) ? content.items.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object" && !Array.isArray(item)) : [];

  if (section.type === "newsletter") {\n    return <section className="newsletter-section published-cms-section" data-cms-section={section.id} style={{ backgroundColor, color: textColor }}><div className="page-wrap newsletter-inner"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}{heading && <h2>{heading}</h2>}{body && <p>{body}</p>}</div><form onSubmit={event => { event.preventDefault(); window.alert(cmsString(content.successMessage, "Newsletter preview only. Connect the subscription service before launch.")); }}><input type="email" required placeholder={cmsString(content.inputPlaceholder, "Your email address")} aria-label={cmsString(content.inputLabel, "Your email address")} /><button className="btn btn-coral" type="submit">{ctaLabel || "Keep me inspired"} <ArrowRight /></button><small>{cmsString(content.note, "Subscription delivery becomes active when the newsletter service is configured.")}</small></form></div></section>;\n  }\n\n  if (section.type === "partnerBanner") {\n    return <section className="partner-banner page-wrap published-cms-section" data-cms-section={section.id} style={{ backgroundColor, color: textColor }}>\n      <div className="partner-art">{imageUrl && <img src={imageUrl} alt={imageAlt} loading="lazy" />}<div className="partner-stamp"><HandHeart size={28} /><strong>{cmsString(content.stampText, "Share\\nthe joy").split("\\n").map((line, index) => <span key={index}>{line}{index === 0 ? <br /> : null}</span>)}</strong></div></div>\n      <div className="partner-copy">{eyebrow && <span className="eyebrow">{eyebrow}</span>}{heading && <h2>{heading}</h2>}{body && <p>{body}</p>}\n        {items.length > 0 && <div className="partner-points">{items.map((item, index) => <span key={cmsString(item.id, String(index))}><CheckCircle /> {cmsString(item.label, cmsString(item.title))}</span>)}</div>}\n        {ctaLabel && <button className="btn btn-dark" onClick={() => onNavigate(ctaView)}>{ctaLabel} <ArrowUpRight /></button>}\n      </div>\n    </section>;\n  }\n\n  if (section.type === "promiseList") {
    const promiseIcons = { heart: Heart, shield: ShieldCheck, sparkle: Sparkle, globe: Compass, people: Users };
    return <section className="why-section published-cms-section" data-cms-section={section.id} style={{ backgroundColor, color: textColor }}>
      <div className="page-wrap why-inner"><div className="why-head">{eyebrow && <span className="eyebrow">{eyebrow}</span>}{heading && <h2>{heading}</h2>}{body && <p>{body}</p>}</div>
        <div className="promise-list">{items.map((item, index) => { const key = cmsString(item.icon, "sparkle").toLowerCase() as keyof typeof promiseIcons; const Icon = promiseIcons[key] ?? Sparkle; const title = cmsString(item.title, "A thoughtful promise"); return <div key={cmsString(item.id, title + index)}><span><Icon /></span><section><strong>{title}</strong><p>{cmsString(item.description, cmsString(item.body))}</p></section></div>; })}</div>
      </div>
    </section>;
  }

  if (section.type === "categoryGrid") {
    return <section className="section page-wrap category-section published-cms-section" data-cms-section={section.id}
      style={{ backgroundColor, color: textColor }}>
      <div className="section-heading"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}{heading && <h2>{heading}</h2>}{body && <p>{body}</p>}</div>
        {ctaLabel && <button className="text-link" onClick={() => onNavigate(ctaView)}>{ctaLabel}<ArrowUpRight /></button>}
      </div>
      <div className="category-grid">
        {items.map((item, index) => {
          const name = cmsString(item.name, cmsString(item.title, "Category " + (index + 1)));
          const image = cmsString(item.imageUrl);
          return <button className={"category-tile tile-" + index} key={cmsString(item.id, name)} onClick={() => onNavigate("category:" + name)}>
            {image && <img src={image} alt={cmsString(item.imageAlt, name)} loading="lazy" />}
            <span className="category-shade" />
            <span className="category-copy"><strong>{name}</strong><small>{cmsString(item.description, cmsString(item.body))}</small></span>
            <span className="category-arrow"><ArrowUpRight /></span>
          </button>;
        })}
      </div>
    </section>;
  }

  if (section.type === "destinationExplorer") {
    const destinations = items.map((item, index) => ({
      name: cmsString(item.name, cmsString(item.title, "Destination " + (index + 1))),
      country: cmsString(item.country),
      count: typeof item.count === "number" ? item.count : Number(item.count ?? 0),
      image: cmsString(item.imageUrl),
      note: cmsString(item.note, cmsString(item.description)),
    }));
    return <WorldDestinationExplorer
      destinations={destinations}
      onNavigate={onNavigate}
      eyebrow={eyebrow || "A WORLD OF POSSIBILITIES"}
      heading={heading || "Where will the map take you?"}
      description={body || "Explore our destinations by region, find a place that inspires you and open its journeys."}
      sectionId={section.id}
      backgroundColor={backgroundColor}
      textColor={textColor}
    />;
  }

  if (section.type === "promotion") {
    const price = typeof content.price === "number" ? content.price : Number(content.price ?? 0);
    const oldPrice = typeof content.oldPrice === "number" ? content.oldPrice : Number(content.oldPrice ?? 0);
    const currency = cmsString(content.currency, "INR");
    const formatPrice = (value: number) => { try { return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(value); } catch { return value.toLocaleString("en-IN") + " " + currency; } };
    const image = imageUrl || cmsString(content.image);
    const action = ctaView || cmsString(content.destination, "offers");
    return <section className="offer-feature page-wrap published-cms-section" data-cms-section={section.id}
      style={{ backgroundColor, color: textColor }}>
      <div className="offer-image">{image && <img src={image} alt={imageAlt} loading="lazy" />}</div>
      <div className="offer-copy">
        {eyebrow && <span className="eyebrow" style={{ color: accentColor }}>{eyebrow}</span>}
        {heading && <h2>{heading}</h2>}
        {body && <p>{body}</p>}
        {(price > 0 || oldPrice > 0) && <div className="offer-price">
          <strong>{cmsString(content.offerLabel, "A special journey")}</strong>
          <div>{price > 0 && <b>{formatPrice(price)}</b>}{oldPrice > 0 && <del>{formatPrice(oldPrice)}</del>}<small>{cmsString(content.priceNote, "per person")}</small></div>
        </div>}
        {cmsString(content.offerEndsAt) && <Countdown until={cmsString(content.offerEndsAt)} label={cmsString(content.countdownLabel, "Offer ends in")} />}
        {ctaLabel && <button className="btn btn-dark" onClick={() => onNavigate(action)}>{ctaLabel} <ArrowUpRight /></button>}
      </div>
    </section>;
  }

  if (section.type === "featuredTours") {
    const cmsTours = items.map((item): Tour | null => {
      const required = ["id", "slug", "title", "location", "country", "category", "duration", "imageUrl", "imageAlt", "summary"];
      if (required.some(field => typeof item[field] !== "string") ||
          typeof item.price !== "number" || typeof item.rating !== "number" ||
          typeof item.reviewCount !== "number" || !Array.isArray(item.highlights) ||
          !Array.isArray(item.itinerary) || !Array.isArray(item.includes)) return null;
      return {
        id: String(item.id), slug: String(item.slug), title: String(item.title), location: String(item.location),
        country: String(item.country), category: String(item.category) as Tour["category"], duration: String(item.duration),
        price: Number(item.price), oldPrice: typeof item.oldPrice === "number" ? item.oldPrice : undefined,
        rating: Number(item.rating), reviewCount: Number(item.reviewCount), image: String(item.imageUrl),
        imageAlt: String(item.imageAlt), summary: String(item.summary), highlights: item.highlights as string[],
        itinerary: item.itinerary as Tour["itinerary"], includes: item.includes as string[],
        tag: cmsString(item.tag) || undefined, departure: cmsString(item.departure) || undefined,
        offerEndsAt: cmsString(item.offerEndsAt) || undefined,
      };
    }).filter((tour): tour is Tour => Boolean(tour));
    return <div data-cms-section={section.id} style={{ backgroundColor, color: textColor }}>
      <JourneyCarousel tours={cmsTours} onOpen={onTour}
        eyebrow={eyebrow} heading={heading} description={body} footerNote={cmsString(content.footerNote)} />
    </div>;
  }

  if (section.type === "journeyPathways") {
    const items = Array.isArray(content.items) ? content.items.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object" && !Array.isArray(item)) : [];
    return <section className="journey-pathways page-wrap published-cms-section" data-cms-section={section.id}
      style={{ backgroundColor: cmsString(style.backgroundColor, "transparent"), color: cmsString(style.textColor, "inherit") }}>
      <div className="pathways-intro">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        {heading && <h2>{heading}</h2>}
        {body && <p>{body}</p>}
        {ctaLabel && <button className="pathways-link" onClick={() => onNavigate(ctaView)}>{ctaLabel} <ArrowUpRight size={17}/></button>}
      </div>
      {items.map((item, index) => {
        const title = cmsString(item.title, cmsString(item.heading));
        const image = cmsString(item.imageUrl);
        const view = cmsString(item.ctaView, "tours");
        const label = cmsString(item.number, String(index + 1).padStart(2, "0")) + " / " + cmsString(item.eyebrow, "DISCOVER");
        return <button className="pathway-card" key={cmsString(item.id, String(index))} onClick={() => onNavigate(view)}>
          {image && <img src={image} alt={cmsString(item.imageAlt, title)} loading="lazy"/>}
          <span className="pathway-shade"/>
          <span className="pathway-number">{label}</span>
          <span className="pathway-copy"><strong>{title}</strong><small>{cmsString(item.description, cmsString(item.body))}</small><b>{cmsString(item.ctaLabel, "Explore") } <ArrowUpRight size={16}/></b></span>
        </button>;
      })}
    </section>;
  }

  return <section className="section page-wrap published-cms-section" data-cms-section={section.id}
    style={{ backgroundColor, color: textColor, maxWidth, marginInline: "auto", padding: "clamp(2.5rem, 5vw, 5rem) clamp(1rem, 3vw, 2rem)", borderRadius: cmsString(style.radius, "0") }}>
    {eyebrow && <span className="eyebrow" style={{ color: accentColor }}>{eyebrow}</span>}
    {heading && <h2>{heading}</h2>}
    {body && <p style={{ maxWidth: "72ch", lineHeight: 1.75 }}>{body}</p>}
    {imageUrl && <img src={imageUrl} alt={imageAlt} loading="lazy" style={{ display: "block", width: "100%", maxHeight: "560px", objectFit: "cover", borderRadius: "12px", marginBlock: "1.5rem" }} />}
    {items.length > 0 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: "1rem", marginTop: "1.5rem" }}>
      {items.map((item, index) => {
        const itemTitle = cmsString(item.title, cmsString(item.heading));
        const itemBody = cmsString(item.body, cmsString(item.description));
        const itemImage = cmsString(item.imageUrl);
        return <article key={cmsString(item.id, String(index))} style={{ padding: "1.25rem", border: "1px solid color-mix(in srgb, currentColor 14%, transparent)", borderRadius: "12px" }}>
          {itemImage && <img src={itemImage} alt={cmsString(item.imageAlt, itemTitle)} loading="lazy" style={{ width: "100%", aspectRatio: "16 / 10", objectFit: "cover", borderRadius: "8px" }} />}
          {itemTitle && <h3>{itemTitle}</h3>}
          {itemBody && <p>{itemBody}</p>}
        </article>;
      })}
    </div>}
    {ctaLabel && <button type="button" className="btn btn-dark" onClick={() => onNavigate(ctaView)} style={{ marginTop: "1.25rem" }}>{ctaLabel} <ArrowUpRight /></button>}
  </section>;
}

export default function HomePage({ locale, onNavigate, onTour, onSearch, onPlanWithDisha }: { locale: string; onNavigate: (view: string) => void; onTour: (tour: Tour) => void; onSearch: (filters: { destination: string; traveller: string; when: string }) => void; onPlanWithDisha: (filters: { destination: string; traveller: string; when: string }) => void }) {
  const t = getTranslations(locale);
  const [homeContent, setHomeContent] = useState(getDemoHomeContent);
  const [publishedHomepage, setPublishedHomepage] = useState<HomepageDocument | null>(null);
  const [heroDestination, setHeroDestination] = useState("Europe");
  const [travellerType, setTravellerType] = useState("Couples & friends");
  const [travelWhen, setTravelWhen] = useState("Any time");
  const [destinationQuery, setDestinationQuery] = useState("");
  const [heroSettings, setHeroSettings] = useState<HeroSettings>({
    heroTitle: "See the world,", heroAccent: "one story at a time.", heroKicker: "CURATED JOURNEYS WORLDWIDE",
    heroSeason: "FEATURED JOURNEY · 2027", heroDescription: "Expertly crafted holidays across the world, with every detail thoughtfully taken care of.",
    heroCta: "See the journey", heroStampTop: "THE WORLD IS YOURS", heroStampNumber: "1758",
    heroStampBottom: "TRAVEL · DISCOVER · CONNECT", heroImageUrl: "", heroOverlayColor: "#142f4d",
    heroAccentColor: "#a9d5fb", heroButtonColor: "#245f98", tickerTitle: "THE WORLD, IN MOTION",
    tickerSubtitle: "Explore packages across countries", tickerSpeed: 90, tickerEnabled: true, heroVisible: true,
  });
  useEffect(() => {
    const controller = new AbortController();
    getPublishedHomepage(controller.signal).then(document => {
      if (!document) return;
      setPublishedHomepage(document);
      const hero = document.sections.find(item => item.type === "hero" || item.id === "hero");
      const ticker = document.sections.find(item => item.type === "destinationTicker" || item.id === "destination-ticker");
      const text = (value: unknown, fallback: string) => typeof value === "string" ? value : fallback;
      if (hero) setHeroSettings(current => ({
        ...current,
        heroTitle: text(hero.content.title, current.heroTitle),
        heroAccent: text(hero.content.accent, current.heroAccent),
        heroKicker: text(hero.content.kicker, current.heroKicker),
        heroSeason: text(hero.content.season, current.heroSeason),
        heroDescription: text(hero.content.description, current.heroDescription),
        heroCta: text(hero.content.cta, current.heroCta),
        heroStampTop: text(hero.content.stampTop, current.heroStampTop),
        heroStampNumber: text(hero.content.stampNumber, current.heroStampNumber),
        heroStampBottom: text(hero.content.stampBottom, current.heroStampBottom),
        heroImageUrl: text(hero.content.imageUrl, current.heroImageUrl),
        heroOverlayColor: text(hero.style.overlayColor, current.heroOverlayColor),
        heroAccentColor: text(hero.style.accentColor, current.heroAccentColor),
        heroButtonColor: text(hero.style.buttonColor, current.heroButtonColor),
        heroVisible: hero.visible,
      }));
      if (ticker) setHeroSettings(current => ({
        ...current,
        tickerEnabled: ticker.visible,
        tickerTitle: text(ticker.content.title, current.tickerTitle),
        tickerSubtitle: text(ticker.content.subtitle, current.tickerSubtitle),
        tickerSpeed: typeof ticker.content.speed === "number" ? ticker.content.speed : current.tickerSpeed,
      }));
    }).catch(() => undefined);
    return () => controller.abort();
  }, []);
  const heroStyle = {
    "--hero-overlay": heroSettings.heroOverlayColor,
    "--hero-accent": heroSettings.heroAccentColor,
    "--hero-button": heroSettings.heroButtonColor,
  } as CSSProperties;
  // Apply the saved demo palette to the hero and its descendants explicitly.
  // CSS custom properties on the section remain the source of truth for theme overrides.

  useEffect(() => {
    const controller = new AbortController();
    getHomeContent(controller.signal).then(result => setHomeContent(result.content)).catch(() => undefined);
    return () => controller.abort();
  }, []);
  const mediaFor = (id: string) => homeContent.media.find(media => media.id === id) ?? demoMedia.find(media => media.id === id);
  const mediaForTour = (tour: Tour) => mediaFor("tour-" + tour.id);
  const heroMedia = mediaFor("hero-01");
  const heroImage = heroSettings.heroImageUrl.trim() || heroMedia?.url;

  const featured = homeContent.featuredTourIds.map(findHomeTour).filter((tour): tour is Tour => Boolean(tour)).map(tour => {
    const media = mediaForTour(tour);
    return media ? { ...tour, image: media.url, imageAlt: media.altText } : tour;
  });
  const promotionBase = findHomeTour(homeContent.promotionalTourId) ?? tours.find(tour => tour.oldPrice || tour.offerEndsAt) ?? tours[0];
  const promotionMedia = mediaForTour(promotionBase) ?? heroMedia;
  const promotion = promotionMedia ? { ...promotionBase, image: promotionMedia.url, imageAlt: promotionMedia.altText } : promotionBase;

  return (
    <main className="public-homepage">
      <section className="global-hero" style={heroStyle} hidden={!heroSettings.heroVisible}>
        <div className="global-hero-background" aria-hidden="true" style={heroImage ? { backgroundImage: "url(" + heroImage + ")" } : undefined}/>
        <div className="global-hero-shade" aria-hidden="true"/>
        <div className="global-hero-content page-wrap">
          <div className="global-hero-kicker"><span/> {heroSettings.heroKicker}</div>
          <div className="global-hero-main">
            <div className="global-hero-copy">
              <span className="global-hero-season">{heroSettings.heroSeason}</span>
              <h1>{heroSettings.heroTitle==="See the world,"&&heroSettings.heroAccent==="one story at a time."?(heroDestination==="Europe"?<>See Europe,<br/><em>better than you imagined.</em></>:heroDestination==="Japan"?<>Discover Japan,<br/><em>beyond the familiar.</em></>:<>Find Vietnam,<br/><em>one moment at a time.</em></>):<>{heroSettings.heroTitle}<br/><em>{heroSettings.heroAccent}</em></>}</h1>
              <p>{heroSettings.heroDescription}</p>
              <div className="global-hero-action-row"><button className="global-primary-cta" onClick={()=>onNavigate("tours")}>{heroSettings.heroCta} <ArrowRight size={18}/></button><div className="global-price-note"><span>Thoughtfully planned journeys</span><strong>Personal guidance · Clear details</strong></div></div>
            </div>
            <div className="global-heritage-stamp"><small>{heroSettings.heroStampTop}</small><strong>{heroSettings.heroStampNumber}</strong><small>{heroSettings.heroStampBottom}</small></div>
          </div>
          <div className="global-hero-bottom">
            <div className="global-search-panel">
              <label><MapPin size={19}/><span>Where to?</span><input value={destinationQuery} onChange={e=>setDestinationQuery(e.target.value)} placeholder="Europe, Japan, Vietnam…"/></label>
              <label><UserCircleIcon/><select aria-label="Traveller type" value={travellerType} onChange={e=>setTravellerType(e.target.value)}><option>Couples & friends</option><option>Family</option><option>Solo traveller</option><option>Group / institution</option></select></label>
              <label><CalendarIcon/><select aria-label="Travel period" value={travelWhen} onChange={e=>setTravelWhen(e.target.value)}><option>Any time</option><option>Next 3 months</option><option>Apr – Jun</option><option>Jul – Sep</option><option>Oct – Dec</option></select></label>
              <button onClick={()=>onSearch({ destination: destinationQuery.trim(), traveller: travellerType, when: travelWhen })}><Compass size={18}/> Search</button>
            </div>
            <div className="global-seasonal">
              <span>THIS SEASON</span>
              {["Europe","Japan","Vietnam"].map((place,i)=><button key={place} className={heroDestination===place?"active":""} onClick={()=>setHeroDestination(place)}><small>0{i+1}</small>{place}<ArrowUpRight size={15}/></button>)}
            </div>
          </div>
          <div className="global-discovery"><span>NOT SURE WHERE TO GO?</span><button onClick={()=>onNavigate("tours")}>↗ Most booked</button><button onClick={()=>onNavigate("tours")}>◎ Browse journeys <ArrowRight size={14}/></button><button onClick={()=>onNavigate("categories")}>✧ Pick a vibe</button><button onClick={()=>onNavigate("custom")}>✦ Talk to a specialist <ArrowRight size={14}/></button></div>
          <div className="global-hero-caption"><span>INDIA · ASIA · THE WORLD</span><span>THOUGHTFUL JOURNEYS, WHEREVER YOU CALL HOME.</span></div>
        </div>
      </section>
      {!publishedHomepage?.sections.some(section => section.id === "journey-pathways" || section.type === "journeyPathways") && <section className="journey-pathways page-wrap">
        <div className="pathways-intro"><span className="eyebrow">A GOOD PLACE TO BEGIN</span><h2>Travel your way.<br/><em>We’ll shape the details.</em></h2><p>Every traveller has a different reason to go. Start with the kind of journey that feels right.</p><button className="pathways-link" onClick={()=>onNavigate("categories")}>Discover all ways to travel <ArrowUpRight size={17}/></button></div>
        <button className="pathway-card" onClick={()=>onNavigate("tours")}><img src={mediaFor("cat-strangers")?.url ?? heroMedia?.url ?? ""} alt="A small group discovering a mountain destination" loading="lazy"/><span className="pathway-shade"/><span className="pathway-number">01 / GO TOGETHER</span><span className="pathway-copy"><strong>Group journeys</strong><small>Shared discoveries. Carefully considered routes.</small><b>Explore departures <ArrowUpRight size={16}/></b></span></button>
        <button className="pathway-card" onClick={()=>onNavigate("custom")}><img src={mediaFor("cat-custom")?.url ?? heroMedia?.url ?? ""} alt="A quiet mountain lake for a tailor-made escape" loading="lazy"/><span className="pathway-shade"/><span className="pathway-number">02 / MAKE IT YOURS</span><span className="pathway-copy"><strong>Tailor-made travel</strong><small>Your pace, your interests, your story.</small><b>Design your journey <ArrowUpRight size={16}/></b></span></button>
        <button className="pathway-card" onClick={()=>onNavigate("categories")}><img src={mediaFor("home-culture")?.url ?? mediaFor("cat-holiday")?.url ?? heroMedia?.url ?? ""} alt="A memorable cultural travel experience" loading="lazy"/><span className="pathway-shade"/><span className="pathway-number">03 / FOLLOW YOUR CURIOSITY</span><span className="pathway-copy"><strong>Meaningful experiences</strong><small>Culture, nature, food and stories.</small><b>Find your experience <ArrowUpRight size={16}/></b></span></button>
      </section>}
      {heroSettings.tickerEnabled && <section className="destination-ticker" aria-label="Featured holiday packages and countries">
        <div className="destination-ticker-heading"><span>{heroSettings.tickerTitle || "THE WORLD, IN MOTION"}</span><strong>{heroSettings.tickerSubtitle || "Explore packages across countries"}</strong></div>
        <div className="destination-ticker-window">
          <div className="destination-ticker-track" style={{ animationDuration: Math.max(35, Math.min(240, Number(heroSettings.tickerSpeed) || 90)) + "s" }}>
            {[0, 1].map(copy => <div className="destination-ticker-group" key={copy} aria-hidden={copy === 1}>
              {homeContent.destinations.map((destination, index) => {
                const packageTour = tours.find(tour => tour.country.toLowerCase() === destination.country.toLowerCase());
                return <button className="destination-ticker-item" key={destination.name + "-" + index} tabIndex={copy === 1 ? -1 : 0} onClick={() => onNavigate("destination:" + destination.name)}>
                  <span className="ticker-country">{destination.country}</span><strong>{packageTour?.title ?? destination.name + " escapes"}</strong><span className="ticker-arrow">↗</span>
                </button>;
              })}
            </div>)}
          </div>
        </div>
      </section>}
      {publishedHomepage?.sections
        .filter(section => section.visible && section.id !== "hero" && section.id !== "destination-ticker")
        .sort((a, b) => a.order - b.order)
        .map(section => <PublishedCmsSection key={section.id} section={section} onNavigate={onNavigate} onTour={onTour}/>)}
      {!publishedHomepage?.sections.some(section => section.visible && (section.id === "destination-explorer" || section.type === "destinationExplorer")) && <WorldDestinationExplorer destinations={homeContent.destinations} onNavigate={onNavigate}/>}
      <section className="lux-proof"><div className="page-wrap lux-proof-inner"><span>THE HAPPY HOLIDAYS ASIA DIFFERENCE</span><p>Considered journeys. Personal guidance. <b>Memories that stay.</b></p><button onClick={() => onNavigate("about")}>Our approach <ArrowUpRight/></button></div></section>
      {!publishedHomepage?.sections.some(section => section.visible && section.type === "categoryGrid") && <section className="section page-wrap category-section">
        <div className="section-heading"><div><span className="eyebrow">MADE FOR THE WAY YOU TRAVEL</span><h2>{t.categories}</h2><p>From a few days away to a journey you have imagined for years.</p></div><button className="text-link" onClick={() => onNavigate("categories")}>{t.viewAll}<ArrowUpRight /></button></div>
        <div className="category-grid">
          {homeContent.categories.map((category, index) => {
            const asset = mediaFor(category.mediaId) ?? mediaFor("cat-holiday") ?? demoMedia[1];
            if (!asset) return null;
            return <button className={"category-tile tile-" + index} key={category.name} onClick={() => onNavigate("category:" + category.name)}>
              <img src={asset.url} alt={asset.altText} loading="lazy" /><span className="category-shade" />
              <span className="category-copy"><strong>{category.name}</strong><small>{category.description}</small></span><span className="category-arrow"><ArrowUpRight /></span>
            </button>;
          })}
        </div>
      </section>}

      {!publishedHomepage?.sections.some(section => section.visible && section.type === "featuredTours") && <section className="section featured-section">
        <div className="page-wrap">
          <div className="section-heading"><div><span className="eyebrow">A FEW GOOD PLACES TO START</span><h2>{t.popular}</h2><p>Journeys selected for the moments they make possible.</p></div><button className="text-link" onClick={() => onNavigate("tours")}>{t.viewAll}<ArrowUpRight /></button></div>
          <JourneyCarousel tours={featured} onOpen={onTour}/>
        </div>
      </section>}

      {!publishedHomepage?.sections.some(section => section.visible && section.type === "promotion") && <section className="offer-feature page-wrap">
        <div className="offer-image"><img src={promotion.image} alt={promotion.imageAlt} loading="lazy" /></div>
        <div className="offer-copy"><span className="eyebrow">A LITTLE MORE REASON TO GO</span><h2>Some journeys are too good to leave for later.</h2><p>Enjoy a limited-time saving on selected departures. Dates, seats and offer terms are always clear before you book.</p>
          <div className="offer-price"><strong>{promotion.title}</strong><div><b>₹{promotion.price.toLocaleString("en-IN")}</b>{promotion.oldPrice && <del>₹{promotion.oldPrice.toLocaleString("en-IN")}</del>}<small>per person</small></div></div>
          {promotion.offerEndsAt && <Countdown until={promotion.offerEndsAt} label="Offer ends in" />}
          <button className="btn btn-dark" onClick={() => onTour(promotion)}>Explore this journey <ArrowUpRight /></button>
        </div>
      </section>}

      <section className="section page-wrap destination-section">
        <div className="section-heading"><div><span className="eyebrow">PLACES THAT STAY WITH YOU</span><h2>Find a place that feels like yours.</h2><p>Start with a destination. We will help with the rest.</p></div><button className="text-link" onClick={() => onNavigate("destinations")}>All destinations <ArrowUpRight /></button></div>
        <div className="destination-grid">{homeContent.destinations.map((destination, index) => <button className={"destination-card destination-" + index} key={destination.name} onClick={() => onNavigate("destination:" + destination.name)}><img src={destination.image} alt={destination.name} loading="lazy" /><span className="destination-gradient" /><span className="destination-copy"><small>{destination.country} · {destination.count} journeys</small><strong>{destination.name}</strong><em>{destination.note}</em></span><ArrowUpRight className="destination-arrow" /></button>)}</div>
      </section>


      {!publishedHomepage?.sections.some(section => section.type === "promiseList" || section.id === "travel-promises") && <section className="why-section">
        <div className="page-wrap why-inner"><div className="why-head"><span className="eyebrow">THE GOOD TRAVEL PROMISE</span><h2>{t.why}</h2><p>Good travel is thoughtful from the first conversation to the journey home.</p></div>
          <div className="promise-list"><div><span><Heart /></span><section><strong>People before itineraries</strong><p>Real conversations shape journeys that fit the people taking them.</p></section></div><div><span><ShieldCheck /></span><section><strong>Details taken care of</strong><p>Clear information, reliable coordination and support at every step.</p></section></div><div><span><Sparkle /></span><section><strong>Room for the unexpected</strong><p>Well-planned journeys still leave space for discovery and delight.</p></section></div></div>
        </div>
      </section>

      {!publishedHomepage?.sections.some(section => section.type === "partnerBanner" || section.id === "partner-banner") && <section className="partner-banner page-wrap">
        <div className="partner-art"><img src={mediaFor("home-partner")?.url ?? heroMedia?.url ?? ""} alt={mediaFor("home-partner")?.altText ?? "Travel inspiration"} loading="lazy" /><div className="partner-stamp"><HandHeart size={28} /><strong>Share<br />the joy</strong></div></div>
        <div className="partner-copy"><span className="eyebrow">GOOD TRIPS TRAVEL BY WORD OF MOUTH</span><h2>{t.partner}</h2><p>Know someone planning a holiday? Recommend a Happy Holidays Asia journey. When an eligible booking is completed, you can receive a referral reward.</p><div className="partner-points"><span><CheckCircle /> No joining fee</span><span><CheckCircle /> Simple sharing links</span><span><CheckCircle /> Clear reward rules</span></div><button className="btn btn-dark" onClick={() => onNavigate("partner")}>Explore the partner program <ArrowUpRight /></button></div>
      </section>

      <CustomerExperienceSuite onNavigate={onNavigate} />

      {!publishedHomepage?.sections.some(section => section.type === "newsletter" || section.id === "newsletter") && <section className="newsletter-section"><div className="page-wrap newsletter-inner"><div><span className="eyebrow">NOTES FROM SOMEWHERE</span><h2>{t.newsletter}</h2><p>Destination ideas, new departures and thoughtful offers. No noise.</p></div><form onSubmit={event => { event.preventDefault(); window.alert("Newsletter preview only. Connect the subscription API before launch."); }}><input type="email" required placeholder="Your email address" aria-label="Your email address" /><button className="btn btn-coral" type="submit">Keep me inspired <ArrowRight /></button><small>Subscription delivery becomes active when the newsletter service is configured.</small></form></div></section>
    </main>
  );
}
