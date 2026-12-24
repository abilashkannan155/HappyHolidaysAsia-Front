import { useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CalendarBlank, MapPin, Plus, Sparkle, Trash } from "@phosphor-icons/react";
import { destinations } from "../data";

type Props = { onPlanWithDisha: (context: Record<string,string>) => void; onNavigate: (view:string) => void };
const styles = ["Culture & food","Nature & outdoors","Rest & recharge","Adventure","A little of everything"];
const budgets = ["Under ₹15,000","₹15,000–₹35,000","₹35,000–₹75,000","₹75,000+","Flexible"];

export default function TripPlanner({onPlanWithDisha,onNavigate}:Props) {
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
    const stop=stops.length?stops[Math.min(stops.length-1,Math.floor(index/(days/stops.length)))]: "Your chosen destination";
    const moments=["Arrive, settle in and get your bearings","Explore local neighbourhoods and landmarks","Discover a local experience at your own pace","Enjoy a flexible day for food, nature or culture","Take a scenic day trip or slow afternoon","Wrap up the journey and prepare to depart"];
    return {day:index+1,stop,title:moments[index%moments.length]};
  }),[days,stops]);
  const addStop=()=>{if(candidate&&stops.length<5&&!stops.includes(candidate)){setStops(current=>[...current,candidate]);setCandidate("");}};
  const moveStop=(index:number,direction:number)=>setStops(current=>{const next=[...current];const target=index+direction;if(target<0||target>=next.length)return next;[next[index],next[target]]=[next[target],next[index]];return next;});
  const sendToDisha=()=>onPlanWithDisha({destination:stops.join(", "),route:stops.join(" → "),adults:String(adults),children:String(children),when:startDate||"Flexible dates",duration:days+" days",mood:style,budget,interests:notes||style,itinerary:itinerary.map(item=>"Day "+item.day+" · "+item.stop+" · "+item.title).join("; "),source:"Interactive trip planner"});
  return <main className="inner-page page-wrap trip-planner-page">
    <header className="trip-planner-hero"><span className="eyebrow">YOUR JOURNEY, YOUR ORDER</span><h1>Build a trip that moves at your pace.</h1><p>Choose the places, shape the route and sketch a day-by-day plan. Nothing is booked; this is your editable starting point for a conversation with Disha.</p><div className="trip-planner-hero-meta"><span><MapPin/> Multi-stop route builder</span><span><CalendarBlank/> Flexible dates</span><span><Sparkle/> Sample itinerary</span></div></header>
    <div className="trip-planner-grid">
      <section className="trip-planner-editor">
        <div className="trip-planner-section-head"><span className="trip-planner-number">01</span><div><h2>Choose your places</h2><p>Add up to five destinations, then arrange them in the order you imagine.</p></div></div>
        <div className="trip-planner-add-stop"><label htmlFor="trip-planner-destination">Destination</label><div><select id="trip-planner-destination" value={candidate} onChange={event=>setCandidate(event.target.value)}><option value="">Choose a destination</option>{available.map(item=><option key={item.name} value={item.name}>{item.name} · {item.country}</option>)}</select><button type="button" onClick={addStop} disabled={!candidate||stops.length>=5}><Plus/> Add stop</button></div></div>
        {stops.length?<ol className="trip-planner-stops">{stops.map((name,index)=>{const place=destinations.find(item=>item.name===name);return <li key={name}><span className="trip-planner-stop-index">{String(index+1).padStart(2,"0")}</span>{place&&<img src={place.image} alt="" loading="lazy"/>}<span className="trip-planner-stop-copy"><strong>{name}</strong><small>{place?.country} · {index===0?"Start here":index===stops.length-1?"Final stop":"Along the way"}</small></span><div className="trip-planner-stop-actions"><button type="button" aria-label={"Move "+name+" up"} onClick={()=>moveStop(index,-1)} disabled={index===0}><ArrowUp/></button><button type="button" aria-label={"Move "+name+" down"} onClick={()=>moveStop(index,1)} disabled={index===stops.length-1}><ArrowDown/></button><button type="button" aria-label={"Remove "+name} onClick={()=>setStops(current=>current.filter(item=>item!==name))}><Trash/></button></div></li>})}</ol>:<div className="trip-planner-empty"><MapPin/><strong>Your route starts here</strong><span>Add destinations to see your journey take shape.</span></div>}
        <div className="trip-planner-divider"/>
        <div className="trip-planner-section-head"><span className="trip-planner-number">02</span><div><h2>Set your travel rhythm</h2><p>Adjust the timing and party details. You can change everything later.</p></div></div>
        <div className="trip-planner-form-grid">
          <label>Start date<input type="date" value={startDate} onChange={event=>setStartDate(event.target.value)}/><small>Leave blank if your dates are flexible.</small></label>
          <label>Trip duration <strong className="trip-planner-value">{days} days</strong><input type="range" min="2" max="21" value={days} onChange={event=>setDays(Number(event.target.value))}/><small>2 to 21 days</small></label>
          <label>Adults<input type="number" min="1" max="30" value={adults} onChange={event=>setAdults(Math.max(1,Math.min(30,Number(event.target.value)||1)))}/></label>
          <label>Children<input type="number" min="0" max="20" value={children} onChange={event=>setChildren(Math.max(0,Math.min(20,Number(event.target.value)||0)))}/></label>
        </div>
        <div className="trip-planner-divider"/>
        <div className="trip-planner-section-head"><span className="trip-planner-number">03</span><div><h2>Choose the feeling</h2><p>What would make this journey feel right?</p></div></div>
        <div className="trip-planner-style-options">{styles.map(item=><button key={item} type="button" className={style===item?"active":""} aria-pressed={style===item} onClick={()=>setStyle(item)}>{item}</button>)}</div>
        <label className="trip-planner-budget">Indicative budget per person<select value={budget} onChange={event=>setBudget(event.target.value)}>{budgets.map(item=><option key={item}>{item}</option>)}</select></label>
        <label className="trip-planner-notes">Anything else we should know?<textarea rows={3} value={notes} onChange={event=>setNotes(event.target.value)} placeholder="Food interests, accessibility needs, celebrations, pace or places you have in mind…"/></label>
      </section>
      <aside className="trip-planner-preview">
        <div className="trip-planner-preview-top"><span className="eyebrow">YOUR JOURNEY PREVIEW</span><span className="trip-planner-preview-count">{stops.length} / 5 stops</span></div>
        <h2>{stops.length?stops.join(" → "):"Your Asia story starts here"}</h2>
        <p>{days} days · {adults} adults · {children} children</p>
        <div className="trip-planner-preview-route">{itinerary.map(item=><article key={item.day}><span>DAY {String(item.day).padStart(2,"0")}</span><div><strong>{item.stop}</strong><small>{item.title}</small></div></article>)}</div>
        <div className="trip-planner-preview-foot"><span>Travel mood</span><strong>{style}</strong><span>Budget guide</span><strong>{budget} / person</strong><span>Travel date</span><strong>{startDate||"To be decided"}</strong></div>
        <button type="button" className="trip-planner-disha" onClick={sendToDisha}><Sparkle/> Refine this plan with Disha <ArrowRight/></button>
        <small className="trip-planner-disclaimer">This is a sample planning outline, not a confirmed itinerary, quote, route distance or live availability. Final routing and services are confirmed by the travel team.</small>
      </aside>
    </div>
    <section className="trip-planner-bottom"><div><span className="eyebrow">NOT READY TO BUILD?</span><h2>Explore journeys already taking shape.</h2><p>Browse the sample catalogue and come back when an idea catches your eye.</p></div><button type="button" onClick={()=>onNavigate("tours")}>Explore journeys <ArrowRight/></button></section>
  </main>;
}
