import { useEffect, useMemo, useRef, useState } from "react";
import { Airplane, ArrowRight, ChatCircleDots, Compass, MapPin, PaperPlaneTilt, X, WhatsappLogo, CalendarBlank, Users, Wallet, Sparkle, Minus, ArrowsOutCardinal } from "@phosphor-icons/react";
import { destinations, tours, type Tour } from "../data";

type Props = { onTour: (tour: Tour) => void; onNavigate: (view: string) => void; onEnquire: (tour?: Tour | null) => void };
type Message = { role: "disha" | "traveller"; text: string };
const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || "919895210343").replace(/\D/g, "");

export default function DishaAssistant({ onTour, onNavigate, onEnquire }: Props) {
  const [open,setOpen]=useState(false);
  const [minimized,setMinimized]=useState(false);
  const [destination,setDestination]=useState("");
  const [travelStyle,setTravelStyle]=useState("Any style");
  const [travellers,setTravellers]=useState("2");
  const [children,setChildren]=useState("0");
  const [tripLength,setTripLength]=useState("Any duration");
  const [interest,setInterest]=useState("A little of everything");
  const [budget,setBudget]=useState("Flexible");
  const [travelMonth,setTravelMonth]=useState("");
  const [question,setQuestion]=useState("");
  const [messages,setMessages]=useState<Message[]>([{role:"disha",text:"Hello! I’m Disha, your Happy Holidays Asia travel companion. Tell me what kind of journey you’re imagining. I can help you explore destinations, compare sample trips and prepare an enquiry."}]);
  const [showPlanner,setShowPlanner]=useState(true);
  const [matches,setMatches]=useState<Tour[]|null>(null);
  const [position,setPosition]=useState<{x:number;y:number}|null>(null);
  const dragRef=useRef<{dx:number;dy:number}|null>(null);
  const panelRef=useRef<HTMLElement>(null);
  const messagesRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{messagesRef.current?.scrollTo({top:messagesRef.current.scrollHeight,behavior:"smooth"});},[messages]);
  useEffect(()=>{if(!open)return;const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==="Escape"){setOpen(false);setPosition(null);}};window.addEventListener("keydown",closeOnEscape);return()=>window.removeEventListener("keydown",closeOnEscape);},[open]);
  useEffect(()=>{
    const move=(event:PointerEvent)=>{if(!dragRef.current)return;const panel=panelRef.current;if(!panel)return;const rect=panel.getBoundingClientRect();setPosition({x:Math.max(8,Math.min(window.innerWidth-rect.width-8,event.clientX-dragRef.current.dx)),y:Math.max(8,Math.min(window.innerHeight-rect.height-8,event.clientY-dragRef.current.dy))});};
    const stop=()=>{dragRef.current=null;};
    window.addEventListener("pointermove",move);window.addEventListener("pointerup",stop);
    return()=>{window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",stop);};
  },[]);
  const startDrag=(event:React.PointerEvent<HTMLDivElement>)=>{if((event.target as HTMLElement).closest("button"))return;const rect=panelRef.current?.getBoundingClientRect();if(!rect)return;dragRef.current={dx:event.clientX-rect.left,dy:event.clientY-rect.top};};
  const filteredTours=useMemo(()=>tours.filter(t=>{
    const requestedPlaces=destination.split(",").map(place=>place.trim().toLowerCase()).filter(Boolean);
    const placeMatch=!requestedPlaces.length||destination==="Surprise me"||requestedPlaces.some(place=>[t.location,t.country,t.title].join(" ").toLowerCase().includes(place)||destinations.some(d=>d.name.toLowerCase()===place&&t.country.toLowerCase()===d.country.toLowerCase()));
    const styleMatch=travelStyle==="Any style"||t.category.toLowerCase().includes(travelStyle.toLowerCase())||(travelStyle==="Adventure"&&/bike|himalaya|nature/i.test([t.title,t.category,t.summary].join(" ")))||(travelStyle==="Culture & heritage"&&/culture|heritage|history|japan|temple/i.test([t.title,t.summary,t.location].join(" ")));
    const budgetMatch=budget==="Flexible"||(budget==="Under ₹15,000"&&t.price<15000)||(budget==="₹15,000–₹35,000"&&t.price>=15000&&t.price<=35000)||(budget==="₹35,000–₹75,000"&&t.price>35000&&t.price<=75000)||(budget==="₹75,000+"&&t.price>75000);
    const durationDays=Number((t.duration.match(/\\d+/)||[])[0]||0);
    const durationMatch=tripLength==="Any duration"||(tripLength==="1–3 days"&&durationDays>=1&&durationDays<=3)||(tripLength==="4–6 days"&&durationDays>=4&&durationDays<=6)||(tripLength==="7+ days"&&durationDays>=7);
    const interestMatch=interest==="A little of everything"||(interest==="Nature & outdoors"&&/nature|mountain|forest|backwater|outdoor|valley/i.test([t.title,t.summary,t.highlights.join(" ")].join(" ")))||(interest==="Culture & food"&&/culture|food|heritage|temple|local|city/i.test([t.title,t.summary,t.highlights.join(" ")].join(" ")))||(interest==="Relaxation"&&/slow|relax|beach|island|spa|lake/i.test([t.title,t.summary,t.highlights.join(" ")].join(" ")));
    return placeMatch&&styleMatch&&budgetMatch&&durationMatch&&interestMatch;
  }).slice(0,3),[destination,travelStyle,budget,tripLength,interest]);
  const send=(text:string)=>{
    const value=text.trim();if(!value)return;
    setMessages(prev=>[...prev,{role:"traveller",text:value}]);setQuestion("");
    const lower=value.toLowerCase();
    const found=destinations.find(d=>lower.includes(d.name.toLowerCase()));
    if(found){setDestination(found.name);setMatches(tours.filter(t=>t.country.toLowerCase()===found.country.toLowerCase()).slice(0,3));setMessages(prev=>[...prev,{role:"disha",text:"Lovely choice. I’ve set "+found.name+" as your destination. Use the planner below to refine your travel style, budget and group size, then explore the matching sample journeys."}]);setShowPlanner(true);return;}
    if(/price|cost|budget|cheap|afford/i.test(lower)){setShowPlanner(true);setMessages(prev=>[...prev,{role:"disha",text:"I can narrow the sample journeys by budget. Choose a budget range in the planner; final prices and inclusions must be confirmed with our team."}]);return;}
    if(/visa|weather|safe|safety|flight|hotel|booking|payment|cancel/i.test(lower)){setMessages(prev=>[...prev,{role:"disha",text:"That detail can change by nationality, date and local conditions. I can help prepare the right questions, but please verify current requirements with official sources or our travel specialist before making arrangements."}]);return;}
    setShowPlanner(true);setMessages(prev=>[...prev,{role:"disha",text:"I can help shape that. Choose a destination or let me suggest from our demo catalogue, then set your travel style, group size and budget. For a personal answer, you can also contact our team on WhatsApp."}]);
  };
  const buildPlan=()=>{
    const summary="Plan my trip: "+(destination||"Open to suggestions")+" · "+travelStyle+" · "+travellers+" adult(s), "+children+" child(ren) · "+tripLength+" · "+interest+" · "+budget+(travelMonth?" · "+travelMonth:"");
    setMessages(prev=>[...prev,{role:"traveller",text:summary},{role:"disha",text:filteredTours.length?"I found "+filteredTours.length+" sample journey match(es). These are catalogue examples, not live availability. Open a journey or send an enquiry and our team can confirm the details.":"I don’t see an exact match in the current demo catalogue. I can still help you request a tailor-made itinerary."}]);
    setMatches(filteredTours);
  };
  const waText=encodeURIComponent("Hello Happy Holidays Asia, I need help planning a trip. "+(destination?"Destinations: "+destination+". ":"")+"Travel style: "+travelStyle+". Adults: "+travellers+". Children: "+children+". Duration: "+tripLength+". Interests: "+interest+". Budget: "+budget+".");
  const waUrl=whatsappNumber?"https://wa.me/"+whatsappNumber+"?text="+waText:null;
  const reset=()=>{setDestination("");setTravelStyle("Any style");setTravellers("2");setChildren("0");setTripLength("Any duration");setInterest("A little of everything");setBudget("Flexible");setTravelMonth("");setMatches(null);setMessages([{role:"disha",text:"Let’s start fresh. Where would you love to go?"}]);setShowPlanner(true);};
  return <>
    {!open&&<button className="disha-launcher" onClick={()=>{setOpen(true);setMinimized(false);}} aria-label="Open Disha AI travel planner"><span className="disha-launcher-icon"><Sparkle size={22}/></span><span><strong>Ask Disha AI</strong><small>Your travel companion</small></span><span className="disha-online-dot"/></button>}
    {open&&<section ref={panelRef} className={"disha-panel"+(minimized?" is-minimized":"")} style={position?{left:position.x,top:position.y,right:"auto",bottom:"auto"}:undefined} aria-label="Disha AI travel assistant">
      <div className="disha-header" onPointerDown={startDrag}><div className="disha-avatar"><Sparkle size={19}/></div><div className="disha-heading"><strong>Disha <span>AI</span></strong><small>Happy Holidays Asia · Travel planner</small></div><span className="disha-drag-hint" title="Drag to move"><ArrowsOutCardinal size={15}/></span><button onClick={()=>setMinimized(v=>!v)} aria-label={minimized?"Expand Disha":"Minimize Disha"}>{minimized?<ChatCircleDots/>:<Minus/>}</button><button onClick={()=>{setOpen(false);setPosition(null);}} aria-label="Close Disha"><X/></button></div>
      {!minimized&&<>
        <div className="disha-welcome-strip"><span className="disha-online-dot"/> Demo travel assistant</div>
        <div className="disha-chat-body">
          <div className="disha-messages" ref={messagesRef} aria-live="polite" aria-relevant="additions">{messages.map((message,index)=><div key={index} className={"disha-message "+message.role}><span>{message.role==="disha"?"D":"You"}</span><p>{message.text}</p></div>)}</div>
          <div className="disha-quick-prompts"><button onClick={()=>send("Help me plan a trip to Kerala")}>Explore Kerala</button><button onClick={()=>send("Show me trips within my budget")}>Budget ideas</button><button onClick={()=>send("I need a custom family holiday")}>Family trip</button></div>
          <button className="disha-planner-toggle" onClick={()=>setShowPlanner(v=>!v)}><Compass size={16}/> {showPlanner?"Hide trip planner":"Open trip planner"} <ArrowRight size={15}/></button>
          {showPlanner&&<div className="disha-planner">
            <label><span><MapPin size={14}/> Where to?</span><input value={destination} onChange={e=>setDestination(e.target.value)} placeholder="e.g. Kerala, Bali (separate with commas)" list="disha-destination-options"/><datalist id="disha-destination-options">{destinations.map(d=><option key={d.name} value={d.name}/>)}</datalist><small className="disha-field-help">Choose one or more places, or leave blank for ideas.</small></label>
            <div className="disha-field-row"><label><span><Compass size={14}/> Travel style</span><select value={travelStyle} onChange={e=>setTravelStyle(e.target.value)}>{["Any style","Holiday packages","FIT","Bike tours","Pilgrimage","Adventure","Culture & heritage"].map(x=><option key={x}>{x}</option>)}</select></label><label><span><Users size={14}/> Adults</span><select value={travellers} onChange={e=>setTravellers(e.target.value)}>{["1","2","3","4","5","6","7","8","9","10+"].map(x=><option key={x}>{x}</option>)}</select></label></div>
            <div className="disha-field-row"><label><span><Users size={14}/> Children</span><select value={children} onChange={e=>setChildren(e.target.value)}>{["0","1","2","3","4","5","6"].map(x=><option key={x} value={x}>{x}</option>)}</select></label><label><span><CalendarBlank size={14}/> Trip length</span><select value={tripLength} onChange={e=>setTripLength(e.target.value)}>{["Any duration","1–3 days","4–6 days","7+ days"].map(x=><option key={x}>{x}</option>)}</select></label></div>
            <div className="disha-field-row"><label><span><Compass size={14}/> What do you enjoy?</span><select value={interest} onChange={e=>setInterest(e.target.value)}>{["A little of everything","Nature & outdoors","Culture & food","Relaxation"].map(x=><option key={x}>{x}</option>)}</select></label><label><span><Wallet size={14}/> Budget per person</span><select value={budget} onChange={e=>setBudget(e.target.value)}>{["Flexible","Under ₹15,000","₹15,000–₹35,000","₹35,000–₹75,000","₹75,000+"].map(x=><option key={x}>{x}</option>)}</select></label></div>
            <div className="disha-field-row"><label><span><CalendarBlank size={14}/> When?</span><input type="month" value={travelMonth} onChange={e=>setTravelMonth(e.target.value)}/></label><span className="disha-planner-note">Your preferences shape demo suggestions; final itinerary and quote are confirmed by our team.</span></div>
            <button className="disha-plan-button" onClick={buildPlan}><Sparkle size={16}/> Find my journeys <ArrowRight size={16}/></button>
          </div>}
          {matches!==null&&<div className="disha-matches"><div className="disha-match-heading"><strong>{matches.length?"Suggested sample journeys":"No exact catalogue match"}</strong><button onClick={reset}>Reset</button></div>{matches.length?matches.map(t=><article key={t.id} className="disha-match-card"><img src={t.image} alt={t.imageAlt}/><div><strong>{t.title}</strong><small>{t.location} · {t.duration}</small><b>₹{t.price.toLocaleString("en-IN")} / person</b><div className="disha-match-actions"><button onClick={()=>{onTour(t);setOpen(false);}}>View journey <ArrowRight size={14}/></button><button onClick={()=>{onEnquire(t);setOpen(false);}}>Enquire <PaperPlaneTilt size={13}/></button></div></div></article>):<p className="disha-no-match">Try a flexible budget or request a custom itinerary.</p>}{matches[0]?.itinerary?.length>0&&<section className="disha-itinerary"><strong>Sample day-by-day outline</strong><p>Based on the first matching catalogue journey; the final route is confirmed with the travel team.</p>{matches[0].itinerary.map((day,index)=><div className="disha-itinerary-day" key={day.day}><span>{String(index+1).padStart(2,"0")}</span><div><b>{day.title}</b><small>{day.detail}</small></div></div>)}</section>}</div>}
        </div>
        <form className="disha-composer" onSubmit={e=>{e.preventDefault();send(question);}}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask Disha anything about your trip…" aria-label="Message Disha"/><button type="submit" disabled={!question.trim()} aria-label="Send message"><PaperPlaneTilt size={18}/></button></form>
        <div className="disha-footer-actions"><button onClick={()=>{onEnquire(null);setOpen(false);}}><Airplane size={16}/> Custom trip enquiry</button>{waUrl?<a href={waUrl} target="_blank" rel="noreferrer"><WhatsappLogo size={17}/> Talk to a person</a>:<a href={"https://wa.me/919895210343?text="+waText} target="_blank" rel="noreferrer"><WhatsappLogo size={17}/> Talk to a person</a>}</div>
        <p className="disha-disclaimer">Disha uses the current demo travel catalogue. It does not confirm live prices, availability, bookings, visa rules or payments.</p>
      </>}
    </section>}
  </>;
}
