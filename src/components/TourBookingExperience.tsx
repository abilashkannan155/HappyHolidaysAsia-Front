import { useMemo, useState } from "react";
import { CalendarBlank, CheckCircle, Clock, Info, ShieldCheck, Sparkle, Wallet, CaretLeft, CaretRight, UsersThree } from "@phosphor-icons/react";
import type { Tour } from "../data";

export default function TourBookingExperience({ tour, onEnquire }: { tour: Tour; onEnquire: (tour: Tour) => void }) {
  const [months, setMonths] = useState(6);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [travellers, setTravellers] = useState(2);
  const [showAllMonths, setShowAllMonths] = useState(false);
  const monthly = useMemo(() => Math.ceil(tour.price / months), [tour.price, months]);
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear(); const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date(); today.setHours(0,0,0,0);
    return [...Array(firstWeekday).fill(null), ...Array.from({length:daysInMonth},(_,index)=>index+1)];
  }, [calendarMonth]);
  const monthLabel = calendarMonth.toLocaleDateString("en-IN", {month:"long",year:"numeric"});
  const isDemoDate = (day: number) => [6,13,20,27].includes(day) && new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),day) >= new Date(new Date().setHours(0,0,0,0));
  const selectedLabel = selectedDate ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"}) : "No date selected";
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

    <section className="tour-departure-explorer">
      <div className="tour-section-heading"><span className="eyebrow">CHOOSE WHEN TO GO</span><h2>Find a date that feels right.</h2><p>Explore illustrative departure dates. These are sample calendar markers, not live schedules or confirmed seats.</p></div>
      <div className="tour-calendar-layout">
        <div className="tour-calendar-card">
          <div className="tour-calendar-head"><button type="button" aria-label="Previous month" onClick={()=>setCalendarMonth(current=>new Date(current.getFullYear(),current.getMonth()-1,1))}><CaretLeft/></button><strong>{monthLabel}</strong><button type="button" aria-label="Next month" onClick={()=>setCalendarMonth(current=>new Date(current.getFullYear(),current.getMonth()+1,1))}><CaretRight/></button></div>
          <div className="tour-calendar-grid tour-calendar-weekdays">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(day=><span key={day}>{day}</span>)}</div>
          <div className="tour-calendar-grid">{calendarDays.map((day,index)=>day===null?<span key={`blank-${index}`}/>:<button type="button" key={day} disabled={!isDemoDate(day)} className={`${isDemoDate(day)?"has-demo-date":""} ${selectedDate===new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),day).toISOString().slice(0,10)?"selected":""}`} onClick={()=>setSelectedDate(new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),day).toISOString().slice(0,10))}>{day}</button>)}</div>
          <div className="tour-calendar-legend"><span><i/> Sample departure date</span><span><i/> Unavailable / not listed</span></div>
          <div className="tour-calendar-disclaimer">Sample dates are for demonstrating the calendar only. No inventory, remaining-seat count or departure guarantee is connected.</div>
        </div>
        <div className="tour-date-summary">
          <span className="eyebrow">YOUR TRIP PREFERENCE</span><div className="tour-selected-date"><CalendarBlank/><span><small>Selected date</small><strong>{selectedLabel}</strong></span></div>
          <label className="tour-traveller-count"><span><UsersThree/> Travellers</span><select value={travellers} onChange={event=>setTravellers(Number(event.target.value))}>{[1,2,3,4,5,6,7,8,9,10].map(count=><option key={count} value={count}>{count} {count===1?"traveller":"travellers"}</option>)}</select></label>
          <div className="tour-date-note"><Info/><p>Our team will confirm actual departure dates, group size, availability and the final price before any booking is accepted.</p></div>
          <button type="button" className="btn btn-dark full-btn" onClick={()=>onEnquire(tour)}>Enquire about this date</button>
          <small className="tour-date-selection-footnote">Your selection is a planning preference only and is not reserved or submitted until you contact our team.</small>
        </div>
      </div>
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
