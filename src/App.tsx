import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowUp, CheckCircle, X, WhatsappLogo } from "@phosphor-icons/react";
import { getWhatsAppUrl } from "./services/contactService";
import Header from "./components/Header";
import Footer from "./components/Footer";
import type { EnquiryPayload } from "./components/EnquiryModal";
import { tours, type Tour } from "./data";
import { pathForTour, pathForView, resolveRoute } from "./routing";
import { canonicalPath, getPageMetadata } from "./seo";
import type { TripBrief } from "./types/tripBrief";
import { submitPublicBookingEnquiry } from "./services/contentService";
import { getTranslations } from "./i18n";

const HomePage = lazy(() => import("./pages/HomePage"));
const ToursPage = lazy(() => import("./pages/ToursPage"));
const DetailPage = lazy(() => import("./pages/DetailPage"));
const EnquiryModal = lazy(() => import("./components/EnquiryModal"));
const DishaAssistant = lazy(() => import("./components/DishaAssistant"));
const TripPlanner = lazy(() => import("./components/TripPlanner"));
const HolidayMatchmaker = lazy(() => import("./components/HolidayMatchmaker"));
const AdminPage = lazy(() => import("./pages/AdminPage"));

const CategoryLandingPage = lazy(() => import("./pages/ExperiencePages").then(module => ({ default: module.CategoryLandingPage })));
const SpecialistRequestPage = lazy(() => import("./pages/ExperiencePages").then(module => ({ default: module.SpecialistRequestPage })));
const OffersPage = lazy(() => import("./pages/ExperiencePages").then(module => ({ default: module.OffersPage })));
const AccountExperiencePage = lazy(() => import("./pages/ExperiencePages").then(module => ({ default: module.AccountExperiencePage })));

const AboutPage = lazy(() => import("./pages/MorePages").then(module => ({ default: module.AboutPage })));
const CategoriesPage = lazy(() => import("./pages/MorePages").then(module => ({ default: module.CategoriesPage })));
const ContactPage = lazy(() => import("./pages/MorePages").then(module => ({ default: module.ContactPage })));
const DestinationsPage = lazy(() => import("./pages/MorePages").then(module => ({ default: module.DestinationsPage })));
const DestinationTours = lazy(() => import("./pages/MorePages").then(module => ({ default: module.DestinationTours })));
const LegalPage = lazy(() => import("./pages/MorePages").then(module => ({ default: module.LegalPage })));
const PartnerPage = lazy(() => import("./pages/MorePages").then(module => ({ default: module.PartnerPage })));
const PortalPage = lazy(() => import("./pages/MorePages").then(module => ({ default: module.PortalPage })));
const ServicePage = lazy(() => import("./pages/MorePages").then(module => ({ default: module.ServicePage })));

export default function App() {
  const initialRoute = resolveRoute(window.location.pathname, window.location.search);
  const initialTour = initialRoute.tourSlug ? tours.find(tour => tour.slug === initialRoute.tourSlug) ?? null : null;
  const previousViewRef = useRef(initialRoute.view === "tours" ? "tours" : initialRoute.view);
  const locale = "en";
  const [homeSearch, setHomeSearch] = useState<{ destination: string; traveller: string; when: string }>(() => ({ destination: initialRoute.view.startsWith("tours:") ? initialRoute.view.slice("tours:".length) : "", traveller: "Couples & friends", when: "Any time" }));
  const [view, setView] = useState(initialRoute.view);
  const [selectedTour, setSelectedTour] = useState<Tour | null>(initialTour);
  const [enquiry, setEnquiry] = useState<{ open: boolean; tour?: Tour | null; brief?: TripBrief }>({ open: false });
  const [partnerDialog, setPartnerDialog] = useState(false);
  const [partnerSubmitted, setPartnerSubmitted] = useState(false);
  const [partnerForm, setPartnerForm] = useState({ name: "", email: "", phone: "", channel: "Friends and community" });
  const [enquiryCount, setEnquiryCount] = useState(0);
  const [dishaContext, setDishaContext] = useState<Record<string,string> | null>(null);
  const [floatingOffer, setFloatingOffer] = useState<{ name: string; detail: string } | null>(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("happy-holidays-asia:admin-content:v1") || "{}");
      const offers = Array.isArray(saved.offers) ? saved.offers : [];
      const latest = [...offers].reverse().find((offer: unknown) => {
        if (!offer || typeof offer !== "object") return false;
        const row = offer as { name?: unknown; detail?: unknown; status?: unknown };
        return typeof row.name === "string" && typeof row.detail === "string" && ["Published", "Scheduled"].includes(String(row.status));
      });
      return latest ? { name: latest.name, detail: latest.detail } : null;
    } catch { return null; }
  });
  const [offerDismissed, setOfferDismissed] = useState(false);
  useEffect(() => {
    if (view === "admin") return;
    try {
      const saved = JSON.parse(window.localStorage.getItem("happy-holidays-asia:admin-content:v1") || "{}");
      const offers = Array.isArray(saved.offers) ? saved.offers : [];
      const latest = [...offers].reverse().find((offer: unknown) => {
        if (!offer || typeof offer !== "object") return false;
        const row = offer as { name?: unknown; detail?: unknown; status?: unknown };
        return typeof row.name === "string" && typeof row.detail === "string" && ["Published", "Scheduled"].includes(String(row.status));
      });
      setFloatingOffer(latest ? { name: latest.name, detail: latest.detail } : null);
    } catch { setFloatingOffer(null); }
  }, [view]);

  useEffect(() => {
    const syncOffer = (event: StorageEvent) => {
      if (event.key !== "happy-holidays-asia:admin-content:v1") return;
      try {
        const saved = JSON.parse(event.newValue || "{}");
        const offers = Array.isArray(saved.offers) ? saved.offers : [];
        const latest = [...offers].reverse().find((offer: unknown) => {
          if (!offer || typeof offer !== "object") return false;
          const row = offer as { name?: unknown; detail?: unknown; status?: unknown };
          return typeof row.name === "string" && typeof row.detail === "string" && ["Published", "Scheduled"].includes(String(row.status));
        });
        setFloatingOffer(latest ? { name: latest.name, detail: latest.detail } : null);
        setOfferDismissed(false);
      } catch { setFloatingOffer(null); }
    };
    window.addEventListener("storage", syncOffer);
    return () => window.removeEventListener("storage", syncOffer);
  }, []);


  const rtl = false;
  const pageMetadata = getPageMetadata(view, selectedTour?.title);
  useEffect(() => {
    document.title = pageMetadata.title;
    document.documentElement.lang = locale;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    const setMeta = (selector: string, attribute: "name" | "property", key: string, content: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.content = content;
    };
    setMeta('meta[name="description"]', "name", "description", pageMetadata.description);
    setMeta('meta[property="og:title"]', "property", "og:title", pageMetadata.title);
    setMeta('meta[property="og:description"]', "property", "og:description", pageMetadata.description);
    setMeta('meta[property="og:type"]', "property", "og:type", pageMetadata.type);
    const socialImage = "https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=1200&h=630&q=85";
    setMeta('meta[property="og:image"]', "property", "og:image", socialImage);
    setMeta('meta[property="og:image:alt"]', "property", "og:image:alt", "Travellers overlooking a dramatic mountain valley");
    setMeta('meta[name="twitter:image"]', "name", "twitter:image", socialImage);
    setMeta('meta[name="twitter:image:alt"]', "name", "twitter:image:alt", "Travellers overlooking a dramatic mountain valley");
    setMeta('meta[property="og:url"]', "property", "og:url", window.location.href);
    setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", pageMetadata.title);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", pageMetadata.description);
    setMeta('meta[name="robots"]', "name", "robots", view === "admin" || view === "not-found" ? "noindex, nofollow" : "index, follow");
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = new URL(canonicalPath(view, selectedTour?.slug), window.location.origin).toString();
  }, [view, selectedTour, pageMetadata.title, pageMetadata.description, pageMetadata.type, locale, rtl]);
  const navigate = (next: string, replace = false) => {
    setSelectedTour(null);
    setView(next);
    const nextPath = pathForView(next);
    if (window.location.pathname + window.location.search !== nextPath) {
      window.history[replace ? "replaceState" : "pushState"]({ view: next }, "", nextPath);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openTour = (tour: Tour) => {
    previousViewRef.current = view.startsWith("tours:") ? "tours" : view;
    setSelectedTour(tour);
    const nextPath = pathForTour(tour.slug);
    if (window.location.pathname !== nextPath) window.history.pushState({ view: "tour", slug: tour.slug, previousView: previousViewRef.current }, "", nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const syncRoute = () => {
      const route = resolveRoute(window.location.pathname, window.location.search);
      setView(route.view);
      setHomeSearch(current => ({ ...current, destination: route.view.startsWith("tours:") ? route.view.slice("tours:".length) : route.view === "tours" ? "" : current.destination }));
      const routeTour = route.tourSlug ? tours.find(tour => tour.slug === route.tourSlug) ?? null : null;
      setSelectedTour(routeTour);
      previousViewRef.current = route.tourSlug ? (window.history.state?.previousView ?? "tours") : route.view;
      if (route.tourSlug && !routeTour) {
        window.history.replaceState({ view: "tours" }, "", pathForView("tours"));
        setView("tours");
      } else if (route.view === "home" && window.location.pathname !== "/") {
        window.history.replaceState({ view: "home" }, "", "/");
      }
    };
    syncRoute();
    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);
  const openEnquiry = (tour?: Tour | null, brief?: TripBrief) => {
    const tourBrief: TripBrief | undefined = tour ? {
      destination: tour.location || tour.country,
      travellerType: "Not specified",
      travelStyle: tour.category || "Flexible",
      adults: Number(tour.preferredTravellers) || 2,
      children: 0,
      duration: tour.duration || "To be confirmed",
      interests: tour.highlights?.slice(0, 4).join(", ") || "To be discussed",
      budget: "To be confirmed",
      travelPeriod: tour.preferredTravelDate || "Flexible",
      route: tour.location ? tour.location.split("·").map(value => value.trim()).filter(Boolean).map(destination => ({ destination, days: 0 })) : [],
      itinerary: (tour.itinerary || []).map((day, index) => ({
        day: index + 1,
        destination: tour.location || tour.country || "To be confirmed",
        title: day.title,
        detail: day.detail,
      })),
      comparedJourneys: [],
    } : undefined;
    setEnquiry({ open: true, tour, brief: brief ?? tourBrief });
  };
  const submitEnquiry = async (payload: EnquiryPayload) => {
    const result = await submitPublicBookingEnquiry(payload);
    setEnquiryCount(count => count + 1);
    return result;
  };

  const category = view.startsWith("category:") ? view.slice("category:".length) : undefined;
  const destination = view.startsWith("destination:") ? view.slice("destination:".length) : undefined;

  const page = (() => {
    if (view === "admin") return <AdminPage onExit={() => navigate("home")} />;
    if (selectedTour) return <DetailPage locale={locale} tour={selectedTour} onBack={() => navigate(previousViewRef.current || "tours", true)} onEnquire={(tour) => openEnquiry(tour)} onPlanWithDisha={(tour) => { setDishaContext({ destination: tour.location || tour.country, tourTitle: tour.title, when: "Flexible", source: "Journey detail" }); setSelectedTour(null); navigate("home"); }} />;
    if (view === "home") return <HomePage locale={locale} onNavigate={navigate} onTour={openTour} onSearch={(filters) => { setHomeSearch(filters); navigate(filters.destination.trim() ? "tours:" + filters.destination.trim() : "tours"); }} onPlanWithDisha={(filters) => { setDishaContext({destination:filters.destination,travellers:filters.traveller,when:filters.when,source:"Homepage search"}); navigate("home"); }} />;
    if (view === "tours") return <ToursPage locale={locale} key={JSON.stringify(homeSearch)} onTour={openTour} initialQuery={homeSearch.destination} initialTraveller={homeSearch.traveller} initialWhen={homeSearch.when} />;
    if (view.startsWith("tours:")) return <ToursPage locale={locale} key={view} onTour={openTour} initialQuery={view.slice("tours:".length)} initialTraveller={homeSearch.traveller} initialWhen={homeSearch.when} />;
    if (view === "destinations") return <DestinationsPage onNavigate={navigate} />;
    if (view === "trip-planner") return <TripPlanner locale={locale} onNavigate={navigate} onPlanWithDisha={(context) => { setDishaContext(context); navigate("home"); }} />;
    if (view === "matchmaker") return <HolidayMatchmaker onTour={openTour} onNavigate={navigate} onRefineWithDisha={(context) => { setDishaContext(context); navigate("home"); }} />;
    if (view === "categories") return <CategoriesPage locale={locale} onNavigate={navigate} />;
    if (view === "custom") return <SpecialistRequestPage kind="custom" locale={locale} />;
    if (view === "fit-request") return <SpecialistRequestPage kind="fit" locale={locale} />;
    if (view === "college-request") return <SpecialistRequestPage kind="college" locale={locale} />;
    if (view === "school-request") return <SpecialistRequestPage kind="school" locale={locale} />;
    if (view === "pilgrimage-request") return <SpecialistRequestPage kind="pilgrimage" locale={locale} />;
    if (view === "strangers-request") return <SpecialistRequestPage kind="strangers" locale={locale} />;
    if (view === "bike-request") return <SpecialistRequestPage kind="bike" locale={locale} />;
    if (view === "offers") return <OffersPage onTour={openTour} />;
    if (view === "customer-login") return <AccountExperiencePage kind="traveller" />;
    if (view === "partner-login") return <AccountExperiencePage kind="partner" />;
    if (view === "partner") return <PartnerPage locale={locale} onRegister={() => { setPartnerSubmitted(false); setPartnerForm({ name: "", email: "", phone: "", channel: "Friends and community" }); setPartnerDialog(true); }} />;
    if (view === "portal") return <PortalPage locale={locale} onEnquire={() => navigate("customer-login")} onPartner={() => navigate("partner-login")} />;
    if (view === "about") return <AboutPage locale={locale} />;
    if (view === "contact") return <ContactPage locale={locale} onEnquire={() => openEnquiry(null)} />;
    if (view === "corporate") return <ServicePage locale={locale} kind="corporate" onEnquire={() => openEnquiry(null)} />;
    if (view === "education") return <ServicePage locale={locale} kind="education" onEnquire={() => openEnquiry(null)} />;
    if (view === "privacy" || view === "terms") return <LegalPage kind={view} />;
    if (view === "not-found") return <main className="not-found-page"><span className="not-found-kicker">404 · PAGE NOT FOUND</span><h1>This journey doesn't exist.</h1><p>The address may be outdated, or the page may have moved. Let's get you back to exploring.</p><div className="not-found-actions"><button type="button" onClick={() => navigate("home")}>Back to homepage</button><button type="button" className="secondary" onClick={() => navigate("tours")}>Explore journeys</button></div></main>;
    if (category) return <CategoryLandingPage category={category} onTour={openTour} onEnquire={() => navigate(({ "FIT":"fit-request","College IV":"college-request","School tours":"school-request","Pilgrimage":"pilgrimage-request","Strangers trips":"strangers-request","Bike tours":"bike-request","Custom trips":"custom" } as Record<string,string>)[category] ?? "custom")} />;
    if (destination) return <DestinationTours locale={locale} name={destination} onTour={openTour} onNavigate={navigate} onPlanWithDisha={(name) => { setDishaContext({ destination: name, when: "Flexible", source: "Destination guide" }); navigate("home"); }} />
    return <HomePage locale={locale} onNavigate={navigate} onTour={openTour} onSearch={(filters) => { setHomeSearch(filters); navigate(filters.destination.trim() ? "tours:" + filters.destination.trim() : "tours"); }} onPlanWithDisha={(filters) => { setDishaContext({ destination: filters.destination, travellers: filters.traveller, when: filters.when, source: "Homepage search" }); navigate("home"); }} />;
  })();

  return (
    <div className="app-shell" dir={rtl ? "rtl" : "ltr"}>
      {view !== "admin" && <><div className="topline"><span>Thoughtful journeys, wherever you call home.</span><span>India · UAE · The world <b>↗</b></span></div><Header locale={locale} onNavigate={navigate} /></>}
      <Suspense fallback={<div className="page-loading" role="status">Preparing your journey…</div>}>{page}</Suspense>
      {view !== "admin" && <Footer locale={locale} onNavigate={navigate} />}
      {view !== "admin" && floatingOffer && !offerDismissed && (
        <aside className="floating-latest-offer" aria-label="Latest holiday offer">
          <span className="floating-offer-label">LATEST OFFER</span>
          <div className="floating-offer-copy"><strong>{floatingOffer.name}</strong><small>{floatingOffer.detail}</small></div>
          <button className="floating-offer-cta" onClick={() => navigate("offers")}>View offer <span aria-hidden="true">↗</span></button>
          <button className="floating-offer-close" onClick={() => setOfferDismissed(true)} aria-label="Dismiss latest offer">×</button>
        </aside>
      )}
      {view !== "admin" && <a className="global-whatsapp-contact" href={getWhatsAppUrl()} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><WhatsappLogo size={21}/><span>Chat on WhatsApp</span><i>↗</i></a>}
      {view !== "admin" && <Suspense fallback={null}><DishaAssistant locale={locale} onTour={openTour} onNavigate={navigate} onEnquire={openEnquiry} initialContext={dishaContext} /></Suspense>}
      <button className="back-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top"><ArrowUp /></button>
      {enquiry.open && <Suspense fallback={null}><EnquiryModal tour={enquiry.tour} initialBrief={enquiry.brief} locale={locale} onClose={() => setEnquiry({ open: false })} onSubmit={submitEnquiry} /></Suspense>}
      {partnerDialog && (
        <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setPartnerDialog(false); }}>
          <section className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="partner-title">
            <button className="modal-close" onClick={() => setPartnerDialog(false)} aria-label={getTranslations(locale).partnerClose}><X /></button>
            {partnerSubmitted ? (
              <div className="success-state" role="status">
                <CheckCircle size={48} />
                <h2>{getTranslations(locale).partnerThankYou}</h2>
                <p>{getTranslations(locale).partnerSaved}</p>
                <button className="btn btn-dark" onClick={() => setPartnerDialog(false)}>{getTranslations(locale).partnerDone}</button>
              </div>
            ) : (
              <>
                <span className="eyebrow">{getTranslations(locale).partnerEyebrow}</span>
                <h2 id="partner-title">{getTranslations(locale).partnerTitle}</h2>
                <p className="modal-sub">{getTranslations(locale).partnerIntro}</p>
                <form className="enquiry-form" onSubmit={event => { event.preventDefault(); setPartnerSubmitted(true); }}>
                  <label>{getTranslations(locale).partnerName}<input required value={partnerForm.name} onChange={event => setPartnerForm({ ...partnerForm, name: event.target.value })} placeholder={getTranslations(locale).partnerNamePlaceholder} autoComplete="name" /></label>
                  <label>{getTranslations(locale).partnerEmail}<input required type="email" value={partnerForm.email} onChange={event => setPartnerForm({ ...partnerForm, email: event.target.value })} placeholder={getTranslations(locale).partnerEmailPlaceholder} autoComplete="email" /></label>
                  <label>{getTranslations(locale).partnerPhone}<input required value={partnerForm.phone} onChange={event => setPartnerForm({ ...partnerForm, phone: event.target.value })} placeholder={getTranslations(locale).partnerPhonePlaceholder} autoComplete="tel" /></label>
                  <label>{getTranslations(locale).partnerChannel}<select value={partnerForm.channel} onChange={event => setPartnerForm({ ...partnerForm, channel: event.target.value })}><option value="Friends and community">{getTranslations(locale).partnerFriends}</option><option value="Social media">{getTranslations(locale).partnerSocial}</option><option value="As a customer / traveller">{getTranslations(locale).partnerCustomer}</option><option value="College or local community">{getTranslations(locale).partnerCollege}</option></select></label>
                  <label className="consent"><input type="checkbox" required /> {getTranslations(locale).partnerConsent}</label>
                  <button className="btn btn-dark form-submit" type="submit">{getTranslations(locale).partnerSave} <span>→</span></button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
      <span className="sr-only" aria-live="polite">{enquiryCount ? `${enquiryCount} enquiry preview submissions recorded in this session` : ""}</span>
    </div>
  );
}
