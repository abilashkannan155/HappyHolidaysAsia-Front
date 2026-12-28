import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, CheckCircle, MapPin, WhatsappLogo, BellRinging, Compass, SuitcaseRolling } from "@phosphor-icons/react";
import { tours } from "../data";
import { getWhatsAppUrl } from "../services/contactService";
import "./CustomerExperienceSuite.css";

const checklistItems = [
  "Passport validity checked",
  "Visa and entry requirements reviewed",
  "Flights and hotel confirmations saved",
  "Travel insurance arranged",
  "Airport transfers confirmed",
  "Local currency and payment options prepared",
  "Emergency contacts saved",
  "Weather and packing list reviewed",
];

const destinationDetails = [
  { name: "Kerala", country: "India", region: "South Asia", image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=85", description: "Backwaters, tea hills and slow days" },
  { name: "Bali", country: "Indonesia", region: "Southeast Asia", image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85", description: "Island rituals and ocean air" },
  { name: "Japan", country: "Japan", region: "East Asia", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=85", description: "Design, food and tradition" },
  { name: "Nepal", country: "Nepal", region: "South Asia", image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=85", description: "Mountain culture and open skies" },
  { name: "Vietnam", country: "Vietnam", region: "Southeast Asia", image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=900&q=85", description: "Old towns, food and coastline" },
  { name: "Sri Lanka", country: "Sri Lanka", region: "South Asia", image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=900&q=85", description: "Tea country and coastal escapes" },
  { name: "Italy", country: "Italy", region: "Europe", image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=900&q=85", description: "Coastal villages and timeless cities" },
  { name: "France", country: "France", region: "Europe", image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=85", description: "Art, food and celebrated landscapes" },
  { name: "Switzerland", country: "Switzerland", region: "Europe", image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=85", description: "Alpine rail journeys and mountain air" },
  { name: "South Africa", country: "South Africa", region: "Africa", image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=900&q=85", description: "Wildlife, coastlines and city culture" },
  { name: "Morocco", country: "Morocco", region: "Africa", image: "https://images.unsplash.com/photo-1489749798305-4e6e5a8c7c2f?auto=format&fit=crop&w=900&q=85", description: "Medinas, desert landscapes and craft" },
  { name: "United States", country: "United States", region: "North America", image: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=900&q=85", description: "Iconic cities and open-road escapes" },
  { name: "Canada", country: "Canada", region: "North America", image: "https://images.unsplash.com/photo-1503614472-8c93d56cdad7?auto=format&fit=crop&w=900&q=85", description: "Lakes, forests and mountain towns" },
  { name: "Brazil", country: "Brazil", region: "South America", image: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=900&q=85", description: "Rainforest, rhythm and coastal life" },
  { name: "Australia", country: "Australia", region: "Oceania", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85", description: "Harbour cities and vast landscapes" },
  { name: "New Zealand", country: "New Zealand", region: "Oceania", image: "https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=900&q=85", description: "Dramatic scenery and outdoor journeys" },
];

const money = (value: number) => "₹" + value.toLocaleString("en-IN");

export default function CustomerExperienceSuite({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [selectedTourId, setSelectedTourId] = useState(tours[0]?.id ?? "");
  const selectedTour = tours.find(tour => tour.id === selectedTourId) ?? tours[0];
  const [travellers, setTravellers] = useState(2);
  const [region, setRegion] = useState("All regions");
  const [alertEmail, setAlertEmail] = useState("");
  const [alertDestination, setAlertDestination] = useState("Any destination");
  const [alertSaved, setAlertSaved] = useState(false);
  const [checklist, setChecklist] = useState<boolean[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("hha:travel-checklist:v1") || "[]");
      return checklistItems.map((_, index) => Boolean(stored[index]));
    } catch {
      return checklistItems.map(() => false);
    }
  });
  const filteredDestinations = useMemo(
    () => destinationDetails.filter(item => region === "All regions" || item.region === region),
    [region]
  );
  const completedCount = checklist.filter(Boolean).length;
  const listedTotal = selectedTour ? selectedTour.price * travellers : 0;

  const openWhatsApp = () => {
    const message = [
      "Hello Happy Holidays Asia, I would like a personalised holiday quotation.",
      "Package: " + (selectedTour?.title ?? "Not selected"),
      "Destination: " + (selectedTour?.location || selectedTour?.country || "Please suggest"),
      "Travellers: " + travellers,
      "Please verify live supplier rates, available dates, taxes and inclusions.",
    ].join("\n");
    window.open(getWhatsAppUrl(message), "_blank", "noopener,noreferrer");
  };

  const toggleChecklist = (index: number) => {
    setChecklist(current => {
      const next = current.map((value, itemIndex) => itemIndex === index ? !value : value);
      try {
        localStorage.setItem("hha:travel-checklist:v1", JSON.stringify(next));
      } catch {
        // Storage may be unavailable.
      }
      return next;
    });
  };

  const savePriceAlert = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const record = {
      email: alertEmail.trim(),
      destination: alertDestination,
      createdAt: new Date().toISOString(),
      status: "pending-provider-connection",
    };
    try {
      const existing = JSON.parse(localStorage.getItem("hha:price-alerts:v1") || "[]");
      localStorage.setItem("hha:price-alerts:v1", JSON.stringify([...existing, record]));
      setAlertSaved(true);
    } catch {
      setAlertSaved(false);
    }
  };

  return (
    <div className="customer-experience-suite">
      <section className="cx-section cx-stories" aria-labelledby="cx-stories-title">
        <div className="cx-heading-row">
          <div>
            <span className="cx-eyebrow">TRAVELLER MOMENTS</span>
            <h2 id="cx-stories-title">The best part is <em>what stays with you.</em></h2>
            <p>Stories from verified Happy Holidays Asia travellers, published only with their permission.</p>
          </div>
        </div>
        <div className="cx-stories-empty">
          <span className="cx-story-preview-label">CUSTOMER STORIES</span>
          <h3>Your journey could inspire the next one.</h3>
          <p>We are preparing this space for verified guest reviews and customer-approved photographs. No sample testimonials or unverified ratings are displayed.</p>
          <button className="cx-text-link" onClick={() => onNavigate("contact")}>Share your experience <ArrowUpRight size={17}/></button>
        </div>
      </section>

      <section className="cx-section cx-budget" aria-labelledby="cx-budget-title">
        <div className="cx-budget-intro">
          <span className="cx-eyebrow">PLAN WITH CLARITY</span>
          <h2 id="cx-budget-title">See the listed price.<br/><em>Confirm your trip details.</em></h2>
          <p>Review the current package listing and request a supplier-checked quotation for your dates.</p>
          <label className="cx-field">Choose a journey
            <select value={selectedTourId} onChange={event => setSelectedTourId(event.target.value)}>
              {tours.map(tour => <option key={tour.id} value={tour.id}>{tour.title}</option>)}
            </select>
          </label>
          <label className="cx-field">Travellers
            <div className="cx-stepper">
              <button type="button" onClick={() => setTravellers(value => Math.max(1, value - 1))} aria-label="Remove one traveller">−</button>
              <strong>{travellers}</strong>
              <button type="button" onClick={() => setTravellers(value => Math.min(20, value + 1))} aria-label="Add one traveller">+</button>
            </div>
          </label>
          <p className="cx-disclaimer">This is the current website catalogue figure, not a live supplier-confirmed rate. Final pricing must be checked against travel dates, occupancy, taxes, availability and inclusions before a booking is accepted.</p>
        </div>
        <div className="cx-price-options">
          {selectedTour ? (
            <article className="cx-price-card is-featured">
              <span className="cx-recommended">CURRENT SITE LISTING</span>
              <span className="cx-tier">Website-listed package</span>
              <strong className="cx-price">{money(listedTotal)}</strong>
              <small>site-listed total · {travellers} traveller{travellers > 1 ? "s" : ""}</small>
              <p>Based on the current demo catalogue price. Supplier availability, taxes and final inclusions must be confirmed before payment.</p>
              <button onClick={openWhatsApp}>Request a supplier-checked quote <ArrowRight size={16}/></button>
            </article>
          ) : (
            <p className="cx-disclaimer">Choose a package to view its current website listing.</p>
          )}
        </div>
      </section>

      <section className="cx-section cx-map-section" aria-labelledby="cx-map-title">
        <div className="cx-heading-row">
          <div>
            <span className="cx-eyebrow">THE WORLD, OPEN TO YOU</span>
            <h2 id="cx-map-title">Where will your <em>next story begin?</em></h2>
            <p>Explore destinations around the world. Filter by continent and choose a place to discover its journeys.</p>
          </div>
          <Compass size={36} weight="light"/>
        </div>
        <div className="cx-map-toolbar">
          <span><MapPin size={17}/> INTERNATIONAL DESTINATION DISCOVERY</span>
          <select aria-label="Filter destinations by region" value={region} onChange={event => setRegion(event.target.value)}>
            <option>All regions</option>
            <option>South Asia</option>
            <option>Southeast Asia</option>
            <option>East Asia</option>
            <option>Europe</option>
            <option>Africa</option>
            <option>North America</option>
            <option>South America</option>
            <option>Oceania</option>
          </select>
        </div>
        <div className="cx-map-visual">
          <iframe title="Explore the world map" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=-180%2C-60%2C180%2C85&layer=mapnik"/>
          <span>Explore destinations around the world</span>
        </div>
        <div className="cx-destination-map" role="list" aria-label="Choose an international destination">
          {filteredDestinations.map((destination, index) => (
            <button className={"cx-map-destination cx-map-destination-" + index} key={destination.name} onClick={() => onNavigate("destination:" + destination.name)} role="listitem">
              <img src={destination.image} alt="" loading="lazy"/>
              <span className="cx-map-pin"><MapPin weight="fill"/></span>
              <span className="cx-map-label"><strong>{destination.name}</strong><small>{destination.country} · {destination.description}</small></span>
              <ArrowUpRight className="cx-map-arrow"/>
            </button>
          ))}
        </div>
        <p className="cx-map-note">Destination imagery and descriptions are editorial discovery content. Live package rates will appear only after supplier pricing is connected.</p>
      </section>

      <section className="cx-section cx-offers" aria-labelledby="cx-offers-title">
        <div className="cx-offer-copy">
          <span className="cx-eyebrow">A GOOD REASON TO GO</span>
          <h2 id="cx-offers-title">A little closer to <em>your next escape.</em></h2>
          <p>Choose a destination and register your interest for future offer and price notifications.</p>
          <div className="cx-offer-highlight">
            <span>FEATURED DEPARTURE</span>
            <strong>{tours.find(tour => tour.oldPrice || tour.offerEndsAt)?.title ?? "A thoughtfully planned escape"}</strong>
            <small>Offer details and availability are confirmed by our travel team.</small>
          </div>
        </div>
        <form className="cx-alert-form" onSubmit={savePriceAlert}>
          <BellRinging size={30} weight="light"/>
          <h3>Get a price & offer alert</h3>
          <p>Save your destination preference. Email and push delivery will activate after the notification providers are connected.</p>
          <label className="cx-field">Destination
            <select value={alertDestination} onChange={event => setAlertDestination(event.target.value)}>
              <option>Any destination</option>
              {destinationDetails.map(item => <option key={item.name}>{item.name}</option>)}
            </select>
          </label>
          <label className="cx-field">Email address
            <input type="email" required value={alertEmail} onChange={event => setAlertEmail(event.target.value)} placeholder="you@example.com"/>
          </label>
          <button className="cx-alert-submit" type="submit">{alertSaved ? "Preference saved on this device" : "Save my alert"} <ArrowRight size={17}/></button>
          <small role="status">{alertSaved ? "Saved locally only. No email or push notification has been sent." : "Notification setup pending · No email will be sent yet."}</small>
        </form>
      </section>

      <section className="cx-section cx-checklist" aria-labelledby="cx-checklist-title">
        <div className="cx-checklist-intro">
          <SuitcaseRolling size={34} weight="light"/>
          <span className="cx-eyebrow">BEFORE YOU TAKE OFF</span>
          <h2 id="cx-checklist-title">Feel ready.<br/><em>Enjoy every moment.</em></h2>
          <p>A simple travel-readiness checklist to help keep the important details in one place.</p>
          <div className="cx-progress">
            <span><strong>{completedCount} of {checklistItems.length}</strong> completed</span>
            <div><i style={{ width: (completedCount / checklistItems.length * 100) + "%" }}/></div>
          </div>
          <button className="cx-whatsapp-button" onClick={openWhatsApp}><WhatsappLogo size={19}/> Ask our team about my trip</button>
        </div>
        <div className="cx-checklist-items">
          {checklistItems.map((item, index) => (
            <label className={checklist[index] ? "is-done" : ""} key={item}>
              <input type="checkbox" checked={checklist[index]} onChange={() => toggleChecklist(index)}/>
              <span className="cx-checkmark"><CheckCircle weight="fill"/></span>
              <span>{item}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="cx-section cx-smart-enquiry">
        <div>
          <span className="cx-eyebrow">A REAL PERSON, WHEN YOU NEED ONE</span>
          <h2>Let’s make the details <em>feel effortless.</em></h2>
          <p>Share your preferred journey and traveller count. WhatsApp opens with the details already prepared, so our team can help faster.</p>
        </div>
        <div className="cx-smart-card">
          <div>
            <span>YOUR ENQUIRY SUMMARY</span>
            <strong>{selectedTour?.title ?? "Your next journey"}</strong>
            <small>{selectedTour?.location || selectedTour?.country} · {travellers} traveller{travellers > 1 ? "s" : ""}</small>
          </div>
          <button onClick={openWhatsApp}><WhatsappLogo size={20}/> Continue on WhatsApp <ArrowUpRight size={17}/></button>
          <small>WhatsApp opens in a new tab. Review the message before sending.</small>
        </div>
      </section>
    </div>
  );
}
