import { useMemo, useState } from "react";
import { CalendarBlank, CheckCircle, Clock, Info, ShieldCheck, Sparkle, Wallet, CaretLeft, CaretRight, UsersThree } from "@phosphor-icons/react";
import type { Tour } from "../data";
import { getTranslations } from "../i18n";

export default function TourBookingExperience({ tour, locale = "en", onEnquire }: { tour: Tour; locale?: string; onEnquire: (tour: Tour) => void }) {
  const t = getTranslations(locale);
  const [months, setMonths] = useState(6);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [travellers, setTravellers] = useState(2);
  const monthly = useMemo(() => Math.ceil(tour.price / months), [tour.price, months]);
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear(); const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return [...Array(firstWeekday).fill(null), ...Array.from({length:daysInMonth},(_,index)=>index+1)];
  }, [calendarMonth]);
  const dateLocale = locale === "ml" ? "ml-IN" : locale === "ar" ? "ar" : locale === "hi" ? "hi-IN" : "en-IN";
  const monthLabel = calendarMonth.toLocaleDateString(dateLocale, {month:"long",year:"numeric"});
  const dateKey = (year:number, month:number, day:number) => `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
  const isDemoDate = (day: number) => [6,13,20,27].includes(day) && new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),day) >= new Date(new Date().setHours(0,0,0,0));
  const selectedLabel = selectedDate ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString(dateLocale,{day:"numeric",month:"long",year:"numeric"}) : t.bookingNoDate;
  const steps = [
    ["01", t.bookingStep1Title, t.bookingStep1Text],
    ["02", t.bookingStep2Title, t.bookingStep2Text],
    ["03", t.bookingStep3Title, t.bookingStep3Text],
    ["04", t.bookingStep4Title, t.bookingStep4Text]
  ];
  const promises = [
    [t.bookingPromise1Title, t.bookingPromise1Text],
    [t.bookingPromise2Title, t.bookingPromise2Text],
    [t.bookingPromise3Title, t.bookingPromise3Text],
    [t.bookingPromise4Title, t.bookingPromise4Text]
  ];
  return <div className="tour-booking-experience">
    <section className="tour-price-clarity" aria-labelledby="price-clarity-title">
      <div className="tour-price-copy"><span className="eyebrow">{t.bookingClarityEyebrow}</span><h2 id="price-clarity-title">{t.bookingClarityTitle}</h2><p>{t.bookingClarityText}</p></div>
      <div className="tour-inclusions-card">
        <div className="tour-starting-price"><small>{t.bookingPreviewPrice}</small><strong>₹{tour.price.toLocaleString("en-IN")}</strong><span>{t.bookingStartingPrice}</span></div>
        <div className="tour-inclusion-grid">{tour.includes.map(item => <span key={item}><CheckCircle weight="fill"/>{item}</span>)}</div>
        <div className="tour-price-footnote"><Info/><span>{t.bookingPriceFootnote}</span></div>
      </div>
    </section>

    <section className="tour-departure-explorer">
      <div className="tour-section-heading"><span className="eyebrow">{t.bookingChooseWhen}</span><h2>{t.bookingChooseWhenTitle}</h2><p>{t.bookingChooseWhenText}</p></div>
      <div className="tour-calendar-layout">
        <div className="tour-calendar-card" aria-label={t.bookingCalendarAria}>
          <div className="tour-calendar-head"><button type="button" aria-label={t.bookingPreviousMonth} onClick={()=>setCalendarMonth(current=>new Date(current.getFullYear(),current.getMonth()-1,1))}><CaretLeft/></button><strong>{monthLabel}</strong><button type="button" aria-label={t.bookingNextMonth} onClick={()=>setCalendarMonth(current=>new Date(current.getFullYear(),current.getMonth()+1,1))}><CaretRight/></button></div>
          <div className="tour-calendar-grid tour-calendar-weekdays">{[t.bookingWeekSun,t.bookingWeekMon,t.bookingWeekTue,t.bookingWeekWed,t.bookingWeekThu,t.bookingWeekFri,t.bookingWeekSat].map(day=><span key={day}>{day}</span>)}</div>
          <div className="tour-calendar-grid">{calendarDays.map((day,index)=>day===null?<span key={`blank-${index}`}/>:<button type="button" key={day} disabled={!isDemoDate(day)} className={`${isDemoDate(day)?"has-demo-date":""} ${selectedDate===dateKey(calendarMonth.getFullYear(),calendarMonth.getMonth(),day)?"selected":""}`} onClick={()=>setSelectedDate(dateKey(calendarMonth.getFullYear(),calendarMonth.getMonth(),day))}>{day}</button>)}</div>
          <div className="tour-calendar-legend"><span><i/> {t.bookingSampleDeparture}</span><span><i/> {t.bookingUnavailableDate}</span></div>
          <div className="tour-calendar-disclaimer">{t.bookingCalendarNote}</div>
        </div>
        <div className="tour-date-summary">
          <span className="eyebrow">{t.bookingYourPreference}</span><div className="tour-selected-date"><CalendarBlank/><span><small>{t.bookingSelectedDate}</small><strong>{selectedLabel}</strong></span></div>
          <label className="tour-traveller-count"><span><UsersThree/> {t.bookingTravellers}</span><select value={travellers} onChange={event=>setTravellers(Number(event.target.value))}>{[1,2,3,4,5,6,7,8,9,10].map(count=><option key={count} value={count}>{count} {t.bookingTraveller}</option>)}</select></label>
          <div className="tour-date-note"><Info/><p>{t.bookingConfirmationNote}</p></div>
          <button type="button" className="btn btn-dark full-btn" onClick={()=>onEnquire({...tour, preferredTravelDate:selectedDate ?? "", preferredTravellers:String(travellers) })}>{t.bookingEnquireDate}</button>
          <small className="tour-date-selection-footnote">{t.bookingDatePreferenceNote}</small>
        </div>
      </div>
    </section>

    <section className="tour-planning-calculator">
      <div className="tour-calculator-copy"><span className="eyebrow">{t.bookingPlanAtPace}</span><h2>{t.bookingPaceTitle}</h2><p>{t.bookingPaceText}</p></div>
      <div className="tour-calculator-card"><label htmlFor="trip-savings-months">{t.bookingSavingsOver}</label><select id="trip-savings-months" value={months} onChange={event => setMonths(Number(event.target.value))}><option value={3}>3 {t.bookingSavingsMonth}</option><option value={6}>6 {t.bookingSavingsMonth}</option><option value={9}>9 {t.bookingSavingsMonth}</option><option value={12}>12 {t.bookingSavingsMonth}</option></select><small>{t.bookingSavingsMonthly}</small><strong>₹{monthly.toLocaleString("en-IN")}<small>/ {t.bookingSavingsMonth}</small></strong><p>{t.bookingSavingsNote}</p></div>
    </section>

    <section className="tour-review-preview"><div><span className="eyebrow">{t.bookingTravellerVoices}</span><h2>{t.bookingStoriesTitle}</h2><p>{t.bookingStoriesIntro}</p></div><div className="tour-review-placeholder"><Sparkle/><strong>{t.bookingVerifiedStories}</strong><span>{t.bookingComingAfter}</span></div></section>

    <section className="tour-booking-steps"><div className="tour-section-heading"><span className="eyebrow">{t.bookingStepsEyebrow}</span><h2>{t.bookingStepsTitle}</h2></div><div className="tour-steps-grid">{steps.map(([number,title,description])=><article key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div></section>

    <section className="tour-service-promise"><div className="tour-section-heading"><span className="eyebrow">{t.bookingServiceEyebrow}</span><h2>{t.bookingServiceTitle}</h2></div><div className="tour-promises-grid">{promises.map(([title,description],index)=><article key={title}><span>{index===0?<Sparkle/>:index===1?<ShieldCheck/>:index===2?<Clock/>:<Wallet/>}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div></section>

    <section className="tour-final-cta"><div><span className="eyebrow">{t.bookingFinalEyebrow}</span><h2>{t.bookingFinalTitle}</h2><p>{t.bookingFinalIntro}</p></div><button className="btn btn-dark" onClick={() => onEnquire(tour)}>{t.bookingTalkSpecialist}</button></section>
    <p className="tour-demo-disclaimer">{t.bookingDisclaimer}</p>
  </div>;
}
