import { ArrowUpRight, CheckCircle, MapPin, UsersThree, HandHeart, Gift, QrCode, Wallet, Clock, Globe, Phone, EnvelopeSimple } from "@phosphor-icons/react";
import { destinations, tours } from "../data";
import TourCard from "../components/TourCard";
import type { Tour } from "../data";

export function DestinationsPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  return <main className="inner-page page-wrap"><div className="page-intro"><span className="eyebrow">GO WHERE YOU FEEL CALLED</span><h1>Places that open something in you.</h1><p>Explore destinations with thoughtfully planned ways to experience them.</p></div><div className="dest-list">{destinations.map(d => <button key={d.name} onClick={() => onNavigate("destination:" + d.name)}><img src={d.image} alt={d.name}/><span><small>{d.country} · {d.count} journeys</small><strong>{d.name}</strong><em>{d.note}</em></span><ArrowUpRight/></button>)}</div></main>;
}

export function CategoriesPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  return <main className="inner-page page-wrap"><div className="page-intro"><span className="eyebrow">TRAVEL IN YOUR OWN WAY</span><h1>There is a journey for every kind of traveller.</h1><p>Browse by the experience you want to have.</p></div><div className="category-list">{["Holiday packages","Custom trips","FIT","College IV","School tours","Pilgrimage","Strangers trips","Bike tours"].map((x,i) => <button key={x} onClick={() => onNavigate("category:" + x)}><span>0{i+1}</span><strong>{x}</strong><small>{["Ready-made escapes","Made around your wish list","Independent and flexible","Educational group travel","Safe learning experiences","Meaningful spiritual journeys","Open group adventures","Guided road journeys"][i]}</small><ArrowUpRight/></button>)}</div></main>;
}

export function CustomPage({ onEnquire }: { onEnquire: () => void }) {
  return <main className="inner-page page-wrap"><div className="custom-layout"><div className="page-intro"><span className="eyebrow">YOUR TRIP, YOUR RULES</span><h1>Tell us what you are imagining.</h1><p>Private escapes, family holidays, FIT itineraries and group journeys. We will help turn the idea into a plan.</p><ul className="check-list"><li><CheckCircle/> Flexible dates and destinations</li><li><CheckCircle/> Choose hotels, transfers and experiences</li><li><CheckCircle/> Personalised itinerary and quotation</li><li><CheckCircle/> A real travel specialist to guide you</li></ul><button className="btn btn-dark" onClick={onEnquire}>Start my trip request <ArrowUpRight/></button></div><img src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=85" alt="Quiet alpine lake surrounded by mountains"/></div></main>;
}

export function PartnerPage({ onRegister }: { onRegister: () => void }) {
  return <main className="inner-page page-wrap"><div className="partner-hero"><div><span className="eyebrow">THE HAPPY HOLIDAYS COMMUNITY</span><h1>Good recommendations deserve to be rewarded.</h1><p>Love discovering places and helping friends plan trips? Join our referral partner community. Share journeys you believe in and earn a reward when an eligible referred booking is completed.</p><button className="btn btn-coral" onClick={onRegister}>Become a referral partner <ArrowUpRight/></button></div><img src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1100&q=85" alt="Travel journal with map and camera"/></div>
    <div className="partner-benefits"><div><Gift/><strong>Earn on real bookings</strong><p>Rewards are linked to genuine eligible customer bookings, not recruitment.</p></div><div><QrCode/><strong>Share your own link</strong><p>Use your referral code, shareable URL and QR code.</p></div><div><Wallet/><strong>See every reward</strong><p>Track pending, approved and paid rewards clearly.</p></div></div>
    <h2 className="subsection-title">A simple way to share good travel</h2><div className="steps-row"><div><b>01</b><strong>Join the community</strong><p>Register and accept the referral program terms.</p></div><div><b>02</b><strong>Share a journey</strong><p>Send a unique link or QR code to someone planning a trip.</p></div><div><b>03</b><strong>Earn your reward</strong><p>Eligible rewards appear after booking and payment conditions are met.</p></div></div>
    <p className="fine-print">No joining fee. Reward values, eligibility, holding periods and payout conditions are published before participation. Referral activity is subject to verification and program terms.</p></main>;
}

export function PortalPage({ onEnquire, onPartner }: { onEnquire: () => void; onPartner: () => void }) {
  return <main className="inner-page page-wrap"><div className="page-intro"><span className="eyebrow">YOUR TRAVEL SPACE</span><h1>Welcome back to your journeys.</h1><p>Access your booking, trip details or referral partner account.</p></div><div className="portal-choices"><button onClick={onEnquire}><UsersThree/><strong>Traveller account</strong><p>Request secure access to bookings, itineraries, invoices and travel documents.</p><span>Request booking assistance <ArrowUpRight/></span></button><button onClick={onPartner}><HandHeart/><strong>Referral partner</strong><p>Explore the partner program and request partner access.</p><span>Partner program <ArrowUpRight/></span></button></div><div className="portal-help"><Clock/> Customer accounts will use secure, verified access when the identity API is connected.</div></main>;
}

export function AboutPage() {
  return <main className="inner-page page-wrap"><div className="about-hero"><span className="eyebrow">HAPPY HOLIDAYS ASIA</span><h1>Travel is not a checklist. It is a feeling you carry home.</h1><p>We bring people, places and thoughtful planning together to make journeys feel personal, comfortable and memorable.</p><img src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1600&q=85" alt="Mountain lake destination"/></div><div className="about-values"><div><Globe/><strong>Curious by nature</strong><p>We believe every place has a story worth discovering.</p></div><div><HandHeart/><strong>Personal by design</strong><p>Good service begins by listening carefully.</p></div><div><CheckCircle/><strong>Thoughtful in the details</strong><p>Clear planning and dependable coordination matter.</p></div></div></main>;
}

export function ContactPage({ onEnquire }: { onEnquire: () => void }) {
  return <main className="inner-page page-wrap"><div className="page-intro"><span className="eyebrow">WE WOULD LOVE TO HEAR FROM YOU</span><h1>Let's talk about where you want to go.</h1><p>Ask about a package, request a custom itinerary or plan a group journey.</p></div><div className="contact-layout"><div><div><MapPin/><span><small>Visit or write to us</small><strong>Kerala, India</strong></span></div><div><Phone/><span><small>Call or WhatsApp</small><strong>Business number to be configured</strong></span></div><div><EnvelopeSimple/><span><small>Email</small><strong>Business email to be configured</strong></span></div></div><button className="btn btn-dark" onClick={onEnquire}>Send an enquiry <ArrowUpRight/></button></div></main>;
}

export function ServicePage({ kind, onEnquire }: { kind: "corporate" | "education"; onEnquire: () => void }) {
  const corporate = kind === "corporate";
  return <main className="inner-page page-wrap"><div className="custom-layout"><div className="page-intro"><span className="eyebrow">{corporate ? "BUSINESS TRAVEL" : "LEARNING BEYOND BOUNDARIES"}</span><h1>{corporate ? "Travel coordination for teams and businesses." : "Journeys that make learning real."}</h1><p>{corporate ? "Corporate travel planning, group movement, accommodation coordination and support for business travellers." : "College industrial visits, student group journeys, study mobility information and institution-focused travel support."}</p><button className="btn btn-dark" onClick={onEnquire}>Talk to our team <ArrowUpRight/></button></div><img src={corporate ? "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1100&q=85" : "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1100&q=85"} alt={corporate ? "Business team meeting" : "Students in a group learning activity"}/></div></main>;
}

export function DestinationTours({ name, onTour }: { name: string; onTour: (tour: Tour) => void }) {
  const matches = tours.filter(t => t.location.toLowerCase().includes(name.toLowerCase()) || t.country.toLowerCase() === name.toLowerCase());
  return <main className="inner-page page-wrap"><div className="page-intro"><span className="eyebrow">DESTINATION GUIDE</span><h1>{name}, waiting to be discovered.</h1><p>Explore journeys and experiences for this destination.</p></div><div className="tour-grid">{matches.length ? matches.map(t => <TourCard key={t.id} tour={t} onOpen={onTour}/>) : <div className="empty-state">We are preparing journeys for this destination. Ask us for a custom trip.</div>}</div></main>;
}

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  return <main className="inner-page page-wrap"><div className="page-intro"><span className="eyebrow">INFORMATION</span><h1>{kind === "privacy" ? "Your information matters." : "A few things to know before you go."}</h1><p>{kind === "privacy" ? "We use enquiry and booking details to respond to travel requests and deliver services. Final privacy terms must be approved before launch." : "Package inclusions, availability, payment schedules, cancellations and refunds are confirmed in the customer quotation and booking terms."}</p></div></main>;
}
