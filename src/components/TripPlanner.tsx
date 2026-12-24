import { useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, CalendarBlank, MapPin, Plus, Sparkle, Trash } from "@phosphor-icons/react";
import { destinations } from "../data";
import { getTranslations } from "../i18n";

type Props = { locale: string; onPlanWithDisha: (context: Record<string,string>) => void; onNavigate: (view:string) => void };
const styles = ["Culture & food","Nature & outdoors","Rest & recharge","Adventure","A little of everything"];
const budgets = ["Under ₹15,000","₹15,000–₹35,000","₹35,000–₹75,000","₹75,000+","Flexible"];

export default function TripPlanner({locale,onPlanWithDisha,onNavigate}:Props) {
  const t=getTranslations(locale);
  const styleLabels:Record<string,string>={"Culture & food":t.tripPlannerStyleCulture,"Nature & outdoors":t.tripPlannerStyleNature,"Rest & recharge":t.tripPlannerStyleRest,"Adventure":t.tripPlannerStyleAdventure,"A little of everything":t.tripPlannerStyleAll};
  const budgetLabel=budget==="Flexible"?t.tripPlannerFlexible:budget;
  const [stops,setStops]=useState<string[]>([]);
  const [candidate,setCandidate]=useState("");
  const [startDate,setStartDate]=useState("");
  const [days,setDays]=useState(6);
  const [adults,setAdults]=useState(2);
  const [children,setChildren]=useState(0);
  const [style,setStyle]=useState("A little of everything");
  const [budget,setBudget]=useState("Flexible");
  const [notes,setNotes]=useState("");
  const available=destinations.filter(d=>!stops.includes(d.name));
  const itinerary=useMemo(()=>Array.from({length:days},(_,index)=>{
    const stop=stops.length?stops[Math.min(stops.length-1,Math.floor(index/(days/stops.length)))]: t.tripPlannerChooseDestination;
    const moments=[t.tripPlannerMomentArrival,t.tripPlannerMomentExplore,t.tripPlannerMomentLocal,t.tripPlannerMomentFlexible,t.tripPlannerMomentDayTrip,t.tripPlannerMomentDepart];
    return {day:index+1,stop,title:moments[index%moments.length]};
  }),[days,stops,t.tripPlannerChooseDestination,t.tripPlannerMomentArrival,t.tripPlannerMomentExplore,t.tripPlannerMomentLocal,t.tripPlannerMomentFlexible,t.tripPlannerMomentDayTrip,t.tripPlannerMomentDepart]);
  const addStop=()=>{if(candidate&&stops.length<5&&!stops.includes(candidate)){setStops(current=>[...current,candidate]);setCandidate("");}};
  const moveStop=(index:number,direction:number)=>setStops(current=>{const next=[...current];const target=index+direction;if(target<0||target>=next.length)return next;[next[index],next[target]]=[next[target],next[index]];return next;});
  const sendToDisha=()=>onPlanWithDisha({destination:stops.join(", "),route:stops.join(" → "),adults:String(adults),children:String(children),when:startDate||"Flexible dates",duration:days+" days",mood:style,budget,interests:notes||style,itinerary:itinerary.map(item=>"Day "+item.day+" · "+item.stop+" · "+item.title).join("; "),source:"Interactive trip planner"});
  return <main className="inner-page page-wrap trip-planner-page">
    <header className="trip-planner-hero"><span className="eyebrow">{t.tripPlannerEyebrow}</span><h1>{t.tripPlannerTitle}</h1><p>{t.tripPlannerIntro}</p><div className="trip-planner-hero-meta"><span><MapPin/> {t.tripPlannerRouteBuilder}</span><span><CalendarBlank/> {t.tripPlannerFlexibleDates}</span><span><Sparkle/> {t.tripPlannerSampleItinerary}</span></div></header>
    <div className="trip-planner-grid">
      <section className="trip-planner-editor">
        <div className="trip-planner-section-head"><span className="trip-planner-number">01</span><div><h2>{t.tripPlannerChoosePlaces}</h2><p>{t.tripPlannerChoosePlacesDesc}</p></div></div>
        <div className="trip-planner-add-stop"><label htmlFor="trip-planner-destination">{t.tripPlannerDestination}</label><div><select id="trip-planner-destination" value={candidate} onChange={event=>setCandidate(event.target.value)}><option value="">{t.tripPlannerChooseDestination}</option>{available.map(item=><option key={item.name} value={item.name}>{item.name} · {item.country}</option>)}</select><button type="button" onClick={addStop} disabled={!candidate||stops.length>=5}><Plus/> {t.tripPlannerAddStop}</button></div></div>
        {stops.length?<ol className="trip-planner-stops">{stops.map((name,index)=>{const place=destinations.find(item=>item.name===name);return <li key={name}><span className="trip-planner-stop-index">{String(index+1).padStart(2,"0")}</span>{place&&<img src={place.image} alt="" loading="lazy"/>}<span className="trip-planner-stop-copy"><strong>{name}</strong><small>{place?.country} · {index===0?t.tripPlannerStartHere:index===stops.length-1?t.tripPlannerFinalStop:t.tripPlannerAlongTheWay}</small></span><div className="trip-planner-stop-actions"><button type="button" aria-label={t.tripPlannerMoveUp+" "+name} onClick={()=>moveStop(index,-1)} disabled={index===0}><ArrowUp/></button><button type="button" aria-label={t.tripPlannerMoveDown+" "+name} onClick={()=>moveStop(index,1)} disabled={index===stops.length-1}><ArrowDown/></button><button type="button" aria-label={t.tripPlannerRemoveStop+" "+name} onClick={()=>setStops(current=>current.filter(item=>item!==name))}><Trash/></button></div></li>})}</ol>:<div className="trip-planner-empty"><MapPin/><strong>{t.tripPlannerRouteStarts}</strong><span>{t.tripPlannerAddDestinations}</span></div>}
        <div className="trip-planner-divider"/>
        <div className="trip-planner-section-head"><span className="trip-planner-number">02</span><div><h2>{t.tripPlannerSetRhythm}</h2><p>{t.tripPlannerSetRhythmDesc}</p></div></div>
        <div className="trip-planner-form-grid">
          <label>{t.tripPlannerStartDate}<input type="date" value={startDate} onChange={event=>setStartDate(event.target.value)}/><small>{t.tripPlannerDatesFlexible}</small></label>
          <label>{t.tripPlannerDuration} <strong className="trip-planner-value">{days} {t.tripPlannerDays}</strong><input type="range" min="2" max="21" value={days} onChange={event=>setDays(Number(event.target.value))}/><small>2–21 {t.tripPlannerDays}</small></label>
          <label>{t.tripPlannerAdults}<input type="number" min="1" max="30" value={adults} onChange={event=>setAdults(Math.max(1,Math.min(30,Number(event.target.value)||1)))}/></label>
          <label>{t.tripPlannerChildren}<input type="number" min="0" max="20" value={children} onChange={event=>setChildren(Math.max(0,Math.min(20,Number(event.target.value)||0)))}/></label>
        </div>
        <div className="trip-planner-divider"/>
        <div className="trip-planner-section-head"><span className="trip-planner-number">03</span><div><h2>{t.tripPlannerChooseFeeling}</h2><p>{t.tripPlannerFeelingQuestion}</p></div></div>
        <div className="trip-planner-style-options">{styles.map(item=><button key={item} type="button" className={style===item?"active":""} aria-pressed={style===item} onClick={()=>setStyle(item)}>{styleLabels[item]??item}</button>)}</div>
        <label className="trip-planner-budget">{t.tripPlannerBudget}<select value={budget} onChange={event=>setBudget(event.target.value)}>{budgets.map(item=><option key={item} value={item}>{item==="Flexible"?t.tripPlannerFlexible:item}</option>)}</select></label>
        <label className="trip-planner-notes">{t.tripPlannerNotesLabel}<textarea rows={3} value={notes} onChange={event=>setNotes(event.target.value)} placeholder={t.tripPlannerNotesPlaceholder}/></label>
      </section>
      <aside className="trip-planner-preview">
        <div className="trip-planner-preview-top"><span className="eyebrow">{t.tripPlannerPreview}</span><span className="trip-planner-preview-count">{stops.length} / 5 {t.tripPlannerStops}</span></div>
        <h2>{stops.length?stops.join(" → "):t.tripPlannerYourStory}</h2>
        <p>{days} {t.tripPlannerDays} · {adults} {t.tripPlannerAdults.toLowerCase()} · {children} {t.tripPlannerChildren.toLowerCase()}</p>
        <div className="trip-planner-preview-route">{itinerary.map(item=><article key={item.day}><span>{t.tripPlannerDayLabel} {String(item.day).padStart(2,"0")}</span><div><strong>{item.stop}</strong><small>{item.title}</small></div></article>)}</div>
        <div className="trip-planner-preview-foot"><span>{t.tripPlannerTravelMood}</span><strong>{styleLabels[style]??style}</strong><span>{t.tripPlannerBudgetGuide}</span><strong>{budgetLabel} {t.tripPlannerPerPerson}</strong><span>{t.tripPlannerTravelDate}</span><strong>{startDate||t.tripPlannerToBeDecided}</strong></div>
        <button type="button" className="trip-planner-disha" onClick={sendToDisha}><Sparkle/> {t.tripPlannerRefineDisha} <ArrowRight/></button>
        <small className="trip-planner-disclaimer">{t.tripPlannerDisclaimer}</small>
      </aside>
    </div>
    <section className="trip-planner-bottom"><div><span className="eyebrow">{t.tripPlannerNotReady}</span><h2>{t.tripPlannerExploreExisting}</h2><p>{t.tripPlannerBrowseSamples}</p></div><button type="button" onClick={()=>onNavigate("tours")}>{t.tripPlannerExploreButton} <ArrowRight/></button></section>
  </main>;
}
