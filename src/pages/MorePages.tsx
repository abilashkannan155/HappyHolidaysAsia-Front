import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CheckCircle, MapPin, UsersThree, HandHeart, Gift, QrCode, Wallet, Clock, Globe, Phone, EnvelopeSimple, MagnifyingGlass, X } from "@phosphor-icons/react";
import { destinations as demoDestinations, tours } from "../data";
import TourCard from "../components/TourCard";
import type { Tour } from "../data";
import { getPublicDestinations, getPublicTours, type PublicDestination, type TourPage } from "../services/contentService";

export function DestinationsPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [query,setQuery]=useState("");
  const [country,setCountry]=useState("All regions");
  const [items,setItems]=useState<PublicDestination[]>(demoDestinations);
  const [loading,setLoading]=useState(true);
  const [source,setSource]=useState<"api"|"demo">("demo");
  useEffect(()=>{
    const controller=new AbortController();
    getPublicDestinations(controller.signal).then(result=>{if(!controller.signal.aborted){setItems(result.items);setSource(result.source);}})
      .catch(()=>undefined)
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[]);
  const regions=useMemo(()=>["All regions",...Array.from(new Set(items.map(d=>d.country)))], [items]);
  const filtered=items.filter(d=>(country==="All regions"||d.country===country)&&[d.name,d.country,d.note].join(" ").toLowerCase().includes(query.toLowerCase()));
  const totalPackages=(name:string,countryName:string)=>tours.filter(t=>t.location.toLowerCase().includes(name.toLowerCase())||t.country.toLowerCase()===countryName.toLowerCase()).length;
  return <main className="inner-page page-wrap destination-discovery">
    <div className="page-intro"><span className="eyebrow">GO WHERE YOU FEEL CALLED</span><h1>Find a place that feels like yours.</h1><p>Start with a destination. Discover the journeys, experiences and ways to travel that make it special.</p></div>
    <section className="destination-discovery-toolbar" aria-label="Find destinations">
      <label className="destination-search"><MagnifyingGlass/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search places, countries or experiences" aria-label="Search destinations"/>{query&&<button type="button" onClick={()=>setQuery("")} aria-label="Clear destination search"><X/></button>}</label>
      <div className="destination-regions" aria-label="Filter destinations by country">{regions.map(region=><button type="button" key={region} className={country===region?"active":""} aria-pressed={country===region} onClick={()=>setCountry(region)}>{region}</button>)}</div>
    </section>
    <div className="destination-results-meta"><span>{loading?"Loading destinations…":`${filtered.length} destinations`}</span><span>{source==="demo"?"Preview content":"Published destinations"}</span></div>
    {filtered.length?<div className="destination-discovery-grid">{filtered.map((d,i)=><button className={i===0&&!query&&country==="All regions"?"destination-featured":""} key={d.name} onClick={()=>onNavigate("destination:"+d.name)}>
      <img src={d.image} alt={d.name+" — "+d.note} loading="lazy"/><span className="destination-card-shade"/><span className="destination-card-copy"><small>{d.country} · {totalPackages(d.name,d.country)} sample journeys</small><strong>{d.name}</strong><em>{d.note}</em><b>Explore destination <ArrowUpRight/></b></span>
    </button>)}</div>:<div className="empty-state"><MagnifyingGlass size={32}/><h3>No destinations match</h3><p>Try another place or clear your filters.</p><button className="btn btn-dark" onClick={()=>{setQuery("");setCountry("All regions")}}>Clear search</button></div>}
    <section className="destination-planner"><div><span className="eyebrow">NOT SURE WHERE TO BEGIN?</span><h2>Tell us the kind of trip you have in mind.</h2><p>Share your dates, interests and budget. Our team can suggest destinations and shape a route around you.</p></div><button className="btn btn-dark" onClick={()=>onNavigate("custom")}>Plan a custom journey <ArrowUpRight/></button></section>
  </main>;
}
const experienceStyles = [
{name:"Cultural journeys",desc:"Meet local traditions, crafts, music and everyday life.",image:"https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=82",tag:"PEOPLE & CULTURE"},
{name:"Heritage & history",desc:"Explore ancient places, architecture and stories.",image:"https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=82",tag:"STORIES & PLACE"},
{name:"Culinary escapes",desc:"Discover destinations through markets, kitchens and regional flavours.",image:"https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=82",tag:"FOOD & FLAVOUR"},
{name:"Wildlife & nature",desc:"Find quieter paths through forests, coastlines and wild landscapes.",image:"https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=900&q=82",tag:"NATURE & WILDLIFE"},
{name:"Adventure outdoors",desc:"Take on trails, water, mountains and open roads.",image:"https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=900&q=82",tag:"MOVE & EXPLORE"},
{name:"Wellness & slow travel",desc:"Make space for wellbeing, rest and a more thoughtful pace.",image:"https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=82",tag:"REST & RESET"},
{name:"Spiritual journeys",desc:"Meaningful routes shaped around reflection and pilgrimage.",image:"https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=82",tag:"FAITH & REFLECTION"},
{name:"Educational travel",desc:"Learning beyond the classroom through places and people.",image:"https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=82",tag:"LEARN & DISCOVER"},
{name:"Family & celebration",desc:"Bring generations and friends together for shared moments.",image:"https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=82",tag:"TOGETHER"},
{name:"Photography & creative",desc:"Follow light, landscapes and the details worth remembering.",image:"https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=900&q=82",tag:"SEE DIFFERENTLY"},
{name:"Cycling & motorcycle",desc:"Discover a destination one road and one ride at a time.",image:"https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=82",tag:"THE OPEN ROAD"},
{name:"Sustainable & community",desc:"Travel with care for local livelihoods, culture and nature.",image:"https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=900&q=82",tag:"TRAVEL THOUGHTFULLY"}
];
export function CategoriesPage({ onNavigate }: { onNavigate: (view: string) => void }) {
 const commercial=["Holiday packages","Custom trips","FIT","College IV","School tours","Pilgrimage","Strangers trips","Bike tours"];
 const descriptions=["Ready-made escapes","Made around your wish list","Independent and flexible","Educational group travel","Safe learning experiences","Meaningful spiritual journeys","Open group adventures","Guided road journeys"];
 return <main className="inner-page page-wrap experience-discovery-page">
  <div className="page-intro"><span className="eyebrow">TRAVEL IN YOUR OWN WAY</span><h1>There is a journey for every kind of curiosity.</h1><p>Start with the way you want to feel, the things you want to discover, or the people you want to travel with.</p></div>
  <section className="experience-discovery-section"><div className="section-heading"><div><span className="eyebrow">TRAVEL EXPERIENCES</span><h2>Choose what you want to experience.</h2></div></div><div className="experience-discovery-grid">{experienceStyles.map(item=><button className="experience-discovery-card" key={item.name} onClick={()=>onNavigate("category:"+item.name)}><img src={item.image} alt="" loading="lazy"/><span className="experience-discovery-shade"/><span className="experience-discovery-copy"><small>{item.tag}</small><strong>{item.name}</strong><em>{item.desc}</em><b>Explore experience <ArrowUpRight/></b></span></button>)}</div></section>
  <section className="commercial-category-section"><div className="section-heading"><div><span className="eyebrow">WAYS TO BOOK</span><h2>Choose how you want to travel.</h2></div></div><div className="category-list">{commercial.map((x,i)=><button key={x} onClick={() => onNavigate("category:" + x)}><span>0{i+1}</span><strong>{x}</strong><small>{descriptions[i]}</small><ArrowUpRight/></button>)}</div></section>
 </main>;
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

export function DestinationTours({ name, onTour, onNavigate }: { name: string; onTour: (tour: Tour) => void; onNavigate:(view:string)=>void }) {
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("All journeys");
  const [result,setResult]=useState<TourPage>({items:[],page:1,pageSize:48,totalItems:0,totalPages:1});
  const [loading,setLoading]=useState(true);
  const [source,setSource]=useState<"api"|"demo">("demo");
  useEffect(()=>{
    const controller=new AbortController();
    setLoading(true);
    getPublicTours({page:1,pageSize:48,search:query.trim(),category,destination:name,sort:"recommended"},controller.signal)
      .then(response=>{if(!controller.signal.aborted&&response.page){setResult(response.page);setSource(response.source);}})
      .catch(()=>undefined)
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[name,query,category]);
  const availableCategories=Array.from(new Set([...tours.filter(t=>(t.location.toLowerCase().includes(name.toLowerCase())||t.country.toLowerCase()===name.toLowerCase())).map(t=>t.category),...result.items.map(t=>t.category)]));
  const destinationInfo=destinations.find(d=>d.name.toLowerCase()===name.toLowerCase()||d.country.toLowerCase()===name.toLowerCase());
  const destinationImage=destinationInfo?.image??tours.find(t=>t.country.toLowerCase()===name.toLowerCase())?.image??destinations[0].image;
  const destinationNote=destinationInfo?.note??"A place to discover at your own pace";
  const experienceIdeas=[{title:"Local culture",detail:"Meet the traditions, everyday rhythms and creative life of the place.",icon:"01"},{title:"Food & flavours",detail:"Discover regional dishes, markets and memorable local tables.",icon:"02"},{title:"Nature & outdoors",detail:"Make room for landscapes, fresh air and time outside.",icon:"03"},{title:"History & heritage",detail:"Explore the stories, architecture and places that give the destination character.",icon:"04"}];
  return <main className="inner-page page-wrap destination-detail-page">
    <button className="destination-back" onClick={()=>onNavigate("destinations")}>← All destinations</button>
    <section className="destination-editorial-hero"><img src={destinationImage} alt={name+" destination landscape"} /><div className="destination-editorial-overlay"/><div className="destination-editorial-copy"><span className="eyebrow">THE DESTINATION EDIT · {destinationInfo?.country??name}</span><h1>{name}, waiting to be discovered.</h1><p>{destinationNote}. Find the experiences that speak to you, then shape a journey around your own pace.</p><button className="btn btn-light" onClick={()=>onNavigate("custom")}>Create a journey here <ArrowUpRight/></button></div><span className="destination-editorial-caption">A PLACE TO TAKE YOUR TIME</span></section>
    <section className="destination-story-intro"><div><span className="eyebrow">BEYOND THE CHECKLIST</span><h2>Get to know the place, not just the highlights.</h2></div><p>Every destination has layers: its landscapes, food, people, stories and small discoveries in between. Use this guide as a starting point, then tell us what you would love to experience. Destination notes in this demo are editorial prompts, not a substitute for local travel advice.</p></section>
    <section className="destination-experience-ideas"><div className="section-heading"><div><span className="eyebrow">WAYS TO EXPERIENCE {name.toUpperCase()}</span><h2>Choose what draws you in.</h2></div></div><div className="destination-experience-grid">{experienceIdeas.map(item=><article key={item.icon}><span>{item.icon}</span><h3>{item.title}</h3><p>{item.detail}</p><button onClick={()=>onNavigate("categories")}>Explore travel styles <ArrowUpRight/></button></article>)}</div></section>
    <div className="destination-detail-heading destination-journeys-heading"><span className="eyebrow">CURATED JOURNEYS</span><h2>Find your way around {name}.</h2><p>Browse sample journeys or ask our specialists to create a route around your interests.</p></div>
    <div className="destination-package-toolbar"><label className="destination-search"><MagnifyingGlass/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={"Search journeys in "+name} aria-label={"Search journeys in "+name}/>{query&&<button type="button" onClick={()=>setQuery("")} aria-label="Clear search"><X/></button>}</label><label className="destination-category-filter"><span>Travel style</span><select value={category} onChange={e=>setCategory(e.target.value)}><option>All journeys</option>{availableCategories.map(x=><option key={x}>{x}</option>)}</select></label></div>
    <div className="destination-results-meta"><span>{loading?"Finding journeys…":`${result.totalItems} journeys`}</span><span>{source==="demo"?"Preview catalogue":"Published journeys"} · Availability and prices require confirmation</span></div>
    {loading?<div className="catalog-loading" role="status" aria-label="Loading destination journeys"><span/><span/><span/></div>
    :result.items.length?<div className="tour-grid">{result.items.map(t=><TourCard key={t.id} tour={t} onOpen={onTour}/>)}</div>
    :<div className="empty-state"><MapPin size={32}/><h3>No matching journeys</h3><p>We can still help plan a journey in {name} around your dates and preferences.</p><button className="btn btn-dark" onClick={()=>onNavigate("custom")}>Request a custom itinerary <ArrowUpRight/></button></div>}
  </main>;
}
export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  return <main className="inner-page page-wrap"><div className="page-intro"><span className="eyebrow">INFORMATION</span><h1>{kind === "privacy" ? "Your information matters." : "A few things to know before you go."}</h1><p>{kind === "privacy" ? "We use enquiry and booking details to respond to travel requests and deliver services. Final privacy terms must be approved before launch." : "Package inclusions, availability, payment schedules, cancellations and refunds are confirmed in the customer quotation and booking terms."}</p></div></main>;
}
