import { useMemo, useState } from "react";
import { CalendarBlank, CheckCircle, Clock, CreditCard, Info, ShieldCheck, Sparkle, Wallet } from "@phosphor-icons/react";
import type { Tour } from "../data";

export default function TourBookingExperience({ tour, onEnquire }: { tour: Tour; onEnquire: (tour: Tour) => void }) {
  const [months, setMonths] = useState(6);
  const monthly = useMemo(() => Math.ceil(tour.price / months), [tour.price, months]);
  const steps = [
    ["01", "Tell us your plans", "Share your preferred dates, traveller count and any special requirements."],
    ["02", "Review your proposal", "We discuss the itinerary, inclusions, exclusions and a written quotation."],
    ["03", "Confirm the details", "Availability, supplier terms, cancellation rules and payment schedule are confirmed with you."],
    ["04", "Get ready to travel", "Receive your confirmed documents and pre-departure guidance."]
  ];
  const promises = [
    ["A considered pace", "We explain travel times, hotel changes and the balance between guided time and free time."],
    ["Clear inclusions", "Your proposal lists accommodation, meals, transfers, experiences and any exclusions."],
    ["A human point of contact", "You can speak with our travel team while planning and before departure."],
    ["Details in writing", "Dates, supplier confirmations, payment milestones and cancellation terms are documented."]
  ];
  return <div className="tour-booking-experience">
    <section className="tour-price-clarity" aria-labelledby="price-clarity-title">
      <div className="tour-price-copy"><span className="eyebrow">NO GUESSWORK, JUST CLARITY</span><h2 id="price-clarity-title">One journey.<br/><em>A clear picture.</em></h2><p>Understand what is included before you decide. Your final quotation is confirmed against your dates, group size and selected options.</p></div>
      <div className="tour-inclusions-card">
        <div className="tour-starting-price"><small>Preview price · per person</small><strong>₹{tour.price.toLocaleString("en-IN")}</strong><span>Indicative starting price</span></div>
        <div className="tour-inclusion-grid">{tour.includes.map(item => <span key={item}><CheckCircle weight="fill"/>{item}</span>)}</div>
        <div className="tour-price-footnote"><Info/><span>Flights, visa fees, insurance, taxes, meals not listed and personal expenses are included only when explicitly stated in your written quotation.</span></div>
      </div>
    </section>

    <section className="tour-departure-panel">
      <div><span className="eyebrow">DATES THAT WORK FOR YOU</span><h2>Find your departure.</h2><p>{tour.departure ? `A sample departure currently shown in this preview: ${tour.departure}.` : "Tell us when you would like to travel and we will check suitable options."} Dates and seat availability are not live inventory and must be reconfirmed.</p></div>
      <div className="tour-departure-action"><CalendarBlank/><div><strong>{tour.departure ?? "Your preferred dates"}</strong><small>Availability confirmation required</small></div><button className="btn btn-dark" onClick={() => onEnquire(tour)}>Check dates</button></div>
    </section>

    <section className="tour-planning-calculator">
      <div className="tour-calculator-copy"><span className="eyebrow">PLAN AT YOUR PACE</span><h2>Make room for the journey.</h2><p>See what a personal monthly savings target could look like for this trip. This is a budgeting illustration, not a loan, EMI offer or payment schedule.</p></div>
      <div className="tour-calculator-card"><label htmlFor="trip-savings-months">If you set aside money over</label><select id="trip-savings-months" value={months} onChange={event => setMonths(Number(event.target.value))}><option value={3}>3 months</option><option value={6}>6 months</option><option value={9}>9 months</option><option value={12}>12 months</option></select><small>Indicative monthly savings target</small><strong>₹{monthly.toLocaleString("en-IN")}<small>/ month</small></strong><p>Calculated from the displayed preview price, before any price changes or additional costs.</p></div>
    </section>

    <section className="tour-review-preview"><div><span className="eyebrow">TRAVELLER VOICES</span><h2>Stories worth sharing.</h2><p>We will feature genuine traveller feedback here once reviews have been collected and verified. This demo does not present invented testimonials or customer identities.</p></div><div className="tour-review-placeholder"><Sparkle/><strong>Verified traveller stories</strong><span>Coming after real trips and customer consent.</span></div></section>

    <section className="tour-booking-steps"><div className="tour-section-heading"><span className="eyebrow">FROM IDEA TO DEPARTURE</span><h2>A simple way to get going.</h2></div><div className="tour-steps-grid">{steps.map(([number,title,description])=><article key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div></section>

    <section className="tour-service-promise"><div className="tour-section-heading"><span className="eyebrow">THE HAPPY HOLIDAYS APPROACH</span><h2>Thought through. Clearly explained.</h2></div><div className="tour-promises-grid">{promises.map(([title,description],index)=><article key={title}><span>{index===0?<Sparkle/>:index===1?<ShieldCheck/>:index===2?<Clock/>:<Wallet/>}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div></section>

    <section className="tour-final-cta"><div><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h2>Ready to explore this journey?</h2><p>Ask us for current dates, a detailed quotation and the terms that apply to your trip.</p></div><button className="btn btn-dark" onClick={() => onEnquire(tour)}>Talk to a travel specialist</button></section>
    <p className="tour-demo-disclaimer">Website preview information only. Prices, dates, inclusions and supplier arrangements are illustrative until confirmed in a written quotation. No booking, payment, financing or seat reservation is made on this page.</p>
  </div>;
}
