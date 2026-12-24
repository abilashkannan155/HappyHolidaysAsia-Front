import { useEffect, useMemo, useRef, useState } from "react";
import { Airplane, ArrowRight, ChatCircleDots, Compass, MapPin, PaperPlaneTilt, X, WhatsappLogo, CalendarBlank, Users, Wallet, Sparkle, Minus, ArrowsOutCardinal } from "@phosphor-icons/react";
import { destinations, tours, type Tour } from "../data";

type Props = { onTour: (tour: Tour) => void; onNavigate: (view: string) => void; onEnquire: (tour?: Tour | null, brief?: string) => void; initialContext?: Record<string,string> | null };
type Message = { role: "disha" | "traveller"; text: string };
type DraftDay = { id: string; day: string; title: string; detail: string; stopId?: string };
type RouteStop = { id: string; name: string; days: number };
const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || "919895210343").replace(/\D/g, "");

export default function DishaAssistant({ onTour, onNavigate, onEnquire, initialContext }: Props) {
  const [open,setOpen]=useState(false);
  const [minimized,setMinimized]=useState(false);
  const [destination,setDestination]=useState("");
  const [routeStops,setRouteStops]=useState<RouteStop[]>([]);
  const [newStop,setNewStop]=useState("");
  const [travelStyle,setTravelStyle]=useState("Any style");
  const [travellerGroup,setTravellerGroup]=useState("Not specified");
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
  const [draftDays,setDraftDays]=useState<DraftDay[]>([]);
  const [draftTitle,setDraftTitle]=useState("My travel proposal");
  const [showReview,setShowReview]=useState(false);
  const [position,setPosition]=useState<{x:number;y:number}|null>(null);
  const dragRef=useRef<{dx:number;dy:number}|null>(null);
  const panelRef=useRef<HTMLElement>(null);
  const messagesRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{messagesRef.current?.scrollTo({top:messagesRef.current.scrollHeight,behavior:"smooth"});},[messages]);
  useEffect(()=>{if(!initialContext)return;setOpen(true);setMinimized(false);setShowPlanner(true);if(initialContext.travellers)setTravellerGroup(initialContext.travellers);if(initialContext.mood)setInterest(initialContext.mood);if(initialContext.budget)setBudget(initialContext.budget);if(initialContext.when)setTravelMonth(initialContext.when);setMessages(previous=>[...previous,{role:"disha",text:"I’ve brought your Holiday Matchmaker preferences into this conversation. We can refine the destination, route, dates and daily plan together."}]);},[initialContext]);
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
    const durationDays=Number((t.duration.match(/\d+/)||[])[0]||0);
    const durationMatch=tripLength==="Any duration"||(tripLength==="1–3 days"&&durationDays>=1&&durationDays<=3)||(tripLength==="4–6 days"&&durationDays>=4&&durationDays<=6)||(tripLength==="7+ days"&&durationDays>=7);
    const interestMatch=interest==="A little of everything"||(interest==="Nature & outdoors"&&/nature|mountain|forest|backwater|outdoor|valley/i.test([t.title,t.summary,t.highlights.join(" ")].join(" ")))||(interest==="Culture & food"&&/culture|food|heritage|temple|local|city/i.test([t.title,t.summary,t.highlights.join(" ")].join(" ")))||(interest==="Relaxation"&&/slow|relax|beach|island|spa|lake/i.test([t.title,t.summary,t.highlights.join(" ")].join(" ")));
    return placeMatch&&styleMatch&&budgetMatch&&durationMatch&&interestMatch;
  }).slice(0,3),[destination,travelStyle,budget,tripLength,interest]);
  const send=(text:string)=>{
    const value=text.trim();if(!value)return;
    setMessages(prev=>[...prev,{role:"traveller",text:value}]);setQuestion("");
    const lower=value.toLowerCase();
    const mentioned=destinations.filter(d=>lower.includes(d.name.toLowerCase()));
    if(mentioned.length){
      const names=mentioned.map(d=>d.name);
      setDestination(names.join(", "));
      setRouteStops(names.map((name,index)=>({id:"stop-"+index+"-"+name,name,days:2})));
      setMatches(tours.filter(t=>names.some(name=>{const d=destinations.find(item=>item.name===name);return [t.location,t.title,t.country].join(" ").toLowerCase().includes(name.toLowerCase())||t.country.toLowerCase()===d?.country.toLowerCase();})).slice(0,3));
      setMessages(prev=>[...prev,{role:"disha",text:"Lovely choices: "+names.join(" and ")+". I’ve added them to your planner. You can now refine your group, interests, trip length and budget, then compare the sample journeys."}]);
      setShowPlanner(true);return;
    }
    const adultsMatch=lower.match(/(\d+)\s*(?:adult|adults|people|persons|travellers|travelers)/);
    const childrenMatch=lower.match(/(\d+)\s*(?:child|children|kids)/);
    if(adultsMatch)setTravellers(adultsMatch[1]);
    if(childrenMatch)setChildren(childrenMatch[1]);
    if(/family|kids|children/i.test(lower)&&!childrenMatch){setChildren("2");setMessages(prev=>[...prev,{role:"disha",text:"I’ve allowed for two children as a starting point. Please adjust the children field to match your family."}]);setShowPlanner(true);return;}
    if(/budget|price|cost|cheap|afford/i.test(lower)){
      const budgetChoice=["Under ₹15,000","₹15,000–₹35,000","₹35,000–₹75,000","₹75,000+"].find(option=>lower.includes(option.toLowerCase()));
      if(budgetChoice)setBudget(budgetChoice);
      setShowPlanner(true);setMessages(prev=>[...prev,{role:"disha",text:budgetChoice?"I’ve updated your budget preference. Select Find my journeys to refresh the catalogue matches.":"What budget per person would feel comfortable? You can choose a range in the planner. Sample prices are indicative and must be confirmed."}]);return;
    }
    if(/bike|motorcycle|ride/i.test(lower))setTravelStyle("Bike tours");
    else if(/pilgrim|temple|spiritual/i.test(lower))setTravelStyle("Pilgrimage");
    else if(/adventure|trek|hiking/i.test(lower))setTravelStyle("Adventure");
    else if(/culture|heritage|food|local life/i.test(lower))setInterest("Culture & food");
    else if(/nature|wildlife|forest|mountain/i.test(lower))setInterest("Nature & outdoors");
    if(/history of travel|story of travel|travel history/i.test(lower)){onNavigate("travel-history");setOpen(false);return;}
    if(/visa|weather|safe|safety|flight|hotel|booking|payment|cancel/i.test(lower)){setMessages(prev=>[...prev,{role:"disha",text:"That detail can change by nationality, date and local conditions. I can help prepare the right questions, but please verify current requirements with official sources or our travel specialist before making arrangements."}]);return;}
    if(/itinerary|day by day|plan the trip|build.*plan/i.test(lower)){buildPlan();return;}
    setShowPlanner(true);
    setMessages(prev=>[...prev,{role:"disha",text:"I’ve kept your current trip preferences. To make the suggestions more useful, tell me a destination, your group size, or the kind of experience you enjoy. You can also use the planner fields below; your choices stay here while this page is open."}]);
  };
  useEffect(()=>{if(!matches?.length)return;const selected=matches[0];setDraftTitle(selected.title+" · "+selected.duration);setDraftDays(selected.itinerary.map((day,index)=>({id:selected.id+"-"+index+"-"+day.day,day:day.day,title:day.title,detail:day.detail,stopId:routeStops[0]?.id})));},[matches]);
  const syncRouteStops=(value:string)=>{setDestination(value);setRouteStops(value.split(",").map(name=>name.trim()).filter(Boolean).map((name,index)=>({id:"stop-"+index+"-"+name,name,days:2})));};
  const addRouteStop=()=>{const name=newStop.trim();if(!name)return;const next=[...routeStops,{id:"stop-"+Date.now(),name,days:2}];setRouteStops(next);setDestination(next.map(stop=>stop.name).join(", "));setNewStop("");};
  const updateRouteStop=(id:string,field:"name"|"days",value:string)=>setRouteStops(previous=>{const next=previous.map(stop=>stop.id===id?{...stop,[field]:field==="days"?Math.max(1,Math.min(30,Number(value)||1)):value}:stop);setDestination(next.map(stop=>stop.name).filter(Boolean).join(", "));return next;});
  const moveRouteStop=(index:number,direction:-1|1)=>setRouteStops(previous=>{const target=index+direction;if(target<0||target>=previous.length)return previous;const next=[...previous];[next[index],next[target]]=[next[target],next[index]];setDestination(next.map(stop=>stop.name).join(", "));return next;});
  const removeRouteStop=(id:string)=>setRouteStops(previous=>{const next=previous.filter(stop=>stop.id!==id);setDestination(next.map(stop=>stop.name).join(", "));return next;});
  const moveDraftDay=(index:number,direction:-1|1)=>setDraftDays(previous=>{const target=index+direction;if(target<0||target>=previous.length)return previous;const next=[...previous];[next[index],next[target]]=[next[target],next[index]];return next.map((day,i)=>({...day,day:"Day "+(i+1)}));});
  const addDraftDay=()=>setDraftDays(previous=>[...previous,{id:"custom-"+Date.now(),day:"Day "+(previous.length+1),title:"New experience",detail:"Add your activity, transfer or free-time idea.",stopId:routeStops[0]?.id}]);
  const updateDraftDay=(id:string,field:"title"|"detail"|"stopId",value:string)=>setDraftDays(previous=>previous.map(day=>day.id===id?{...day,[field]:value||undefined}:day));
  const removeDraftDay=(id:string)=>setDraftDays(previous=>previous.filter(day=>day.id!==id).map((day,index)=>({...day,day:"Day "+(index+1)})));
  const printProposal=()=>window.print();
  const buildPlan=()=>{
    const summary="Plan my trip: "+(destination||"Open to suggestions")+" · Traveller type: "+travellerGroup+" · "+travelStyle+" · "+travellers+" adult(s), "+children+" child(ren) · "+tripLength+" · "+interest+" · "+budget+(travelMonth?" · "+travelMonth:"")+" · Route: "+(routeStops.map(stop=>stop.name+" ("+stop.days+" days)").join(" → ")||"To be decided")+" · Daily activities: "+draftDays.map((day,index)=>{const stop=routeStops.find(item=>item.id===day.stopId);return "Day "+(index+1)+" at "+(stop?.name||"unassigned")+": "+day.title;}).join("; ");
    setMessages(prev=>[...prev,{role:"traveller",text:summary},{role:"disha",text:filteredTours.length?"I found "+filteredTours.length+" sample journey match(es). These are catalogue examples, not live availability. Open a journey or send an enquiry and our team can confirm the details.":"I don’t see an exact match in the current demo catalogue. I can still help you request a tailor-made itinerary."}]);
    setMatches(filteredTours);
  };
  const waText=encodeURIComponent("Hello Happy Holidays Asia, I need help planning a trip. Traveller type: "+travellerGroup+". "+(destination?"Destinations: "+destination+". ":"")+"Travel style: "+travelStyle+". Adults: "+travellers+". Children: "+children+". Duration: "+tripLength+". Interests: "+interest+". Budget: "+budget+". Route sequence: "+routeStops.map(stop=>stop.name+" ("+stop.days+" days)").join(" → ")+". Daily plan: "+draftDays.map((day,index)=>{const stop=routeStops.find(item=>item.id===day.stopId);return "Day "+(index+1)+" - "+(stop?.name||"Unassigned")+": "+day.title+" — "+day.detail;}).join(" | "));

  const waUrl=whatsappNumber?"https://wa.me/"+whatsappNumber+"?text="+waText:null;
  const reset=()=>{setDestination("");setRouteStops([]);setNewStop("");setTravelStyle("Any style");setTravellerGroup("Not specified");setTravellers("2");setChildren("0");setTripLength("Any duration");setInterest("A little of everything");setBudget("Flexible");setTravelMonth("");setMatches(null);setMessages([{role:"disha",text:"Let’s start fresh. Where would you love to go?"}]);setShowPlanner(true);};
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
            <label><span><MapPin size={14}/> Where to?</span><input value={destination} onChange={e=>syncRouteStops(e.target.value)} placeholder="e.g. Kerala, Bali (separate with commas)" list="disha-destination-options"/><datalist id="disha-destination-options">{destinations.map(d=><option key={d.name} value={d.name}/>)}</datalist><small className="disha-field-help">Choose one or more places, or leave blank for ideas.</small>{routeStops.length>0&&<div className="disha-route-sequence"><strong>Your destination sequence</strong>{routeStops.map((stop,index)=><div className="disha-route-stop" key={stop.id}><span className="disha-route-stop-number">{index+1}</span><input aria-label={"Destination stop "+(index+1)} value={stop.name} onChange={event=>updateRouteStop(stop.id,"name",event.target.value)} placeholder="Destination"/><label>Days<input aria-label={"Days at stop "+(index+1)} type="number" min="1" max="30" value={stop.days} onChange={event=>updateRouteStop(stop.id,"days",event.target.value)}/></label><div><button type="button" disabled={index===0} onClick={()=>moveRouteStop(index,-1)} aria-label="Move stop up">↑</button><button type="button" disabled={index===routeStops.length-1} onClick={()=>moveRouteStop(index,1)} aria-label="Move stop down">↓</button><button type="button" onClick={()=>removeRouteStop(stop.id)} aria-label="Remove destination">×</button></div></div>)}<small>Planning allocation: {routeStops.reduce((total,stop)=>total+stop.days,0)} days across {routeStops.length} stops. Route order is editable and does not represent verified travel times.</small></div>}<div className="disha-add-stop"><input value={newStop} onChange={event=>setNewStop(event.target.value)} placeholder="Add another destination"/><button type="button" onClick={addRouteStop} disabled={!newStop.trim()}>Add stop</button></div></label>
            <div className="disha-field-row"><label><span><Compass size={14}/> Travel style</span><select value={travelStyle} onChange={e=>setTravelStyle(e.target.value)}>{["Any style","Holiday packages","FIT","Bike tours","Pilgrimage","Adventure","Culture & heritage"].map(x=><option key={x}>{x}</option>)}</select></label><label><span><Users size={14}/> Adults</span><select value={travellers} onChange={e=>setTravellers(e.target.value)}>{["1","2","3","4","5","6","7","8","9","10+"].map(x=><option key={x}>{x}</option>)}</select></label></div>
            <div className="disha-field-row"><label><span><Users size={14}/> Children</span><select value={children} onChange={e=>setChildren(e.target.value)}>{["0","1","2","3","4","5","6"].map(x=><option key={x} value={x}>{x}</option>)}</select></label><label><span><CalendarBlank size={14}/> Trip length</span><select value={tripLength} onChange={e=>setTripLength(e.target.value)}>{["Any duration","1–3 days","4–6 days","7+ days"].map(x=><option key={x}>{x}</option>)}</select></label></div>
            <div className="disha-field-row"><label><span><Compass size={14}/> What do you enjoy?</span><select value={interest} onChange={e=>setInterest(e.target.value)}>{["A little of everything","Nature & outdoors","Culture & food","Relaxation"].map(x=><option key={x}>{x}</option>)}</select></label><label><span><Wallet size={14}/> Budget per person</span><select value={budget} onChange={e=>setBudget(e.target.value)}>{["Flexible","Under ₹15,000","₹15,000–₹35,000","₹35,000–₹75,000","₹75,000+"].map(x=><option key={x}>{x}</option>)}</select></label></div>
            <div className="disha-field-row"><label><span><CalendarBlank size={14}/> When?</span><input type="month" value={travelMonth} onChange={e=>setTravelMonth(e.target.value)}/></label><span className="disha-planner-note">Your preferences shape demo suggestions; final itinerary and quote are confirmed by our team.</span></div>
            <button className="disha-plan-button" onClick={buildPlan}><Sparkle size={16}/> Find my journeys <ArrowRight size={16}/></button>
          </div>}
          {matches!==null&&<div className="disha-matches"><div className="disha-match-heading"><strong>{matches.length?"Suggested sample journeys":"No exact catalogue match"}</strong><button onClick={reset}>Reset</button></div>{matches.length?matches.map(t=><article key={t.id} className="disha-match-card"><img src={t.image} alt={t.imageAlt}/><div><strong>{t.title}</strong><small>{t.location} · {t.duration}</small><b>₹{t.price.toLocaleString("en-IN")} / person</b><div className="disha-match-actions"><button onClick={()=>{onTour(t);setOpen(false);}}>View journey <ArrowRight size={14}/></button><button onClick={()=>{onEnquire(t);setOpen(false);}}>Enquire <PaperPlaneTilt size={13}/></button></div></div></article>):<p className="disha-no-match">Try a flexible budget or request a custom itinerary.</p>}{draftDays.length>0&&<section className="disha-itinerary"><div className="disha-itinerary-heading"><div><strong>Build your day-by-day proposal</strong><p>Editable demo outline · changes stay in this browser session.</p></div><button type="button" onClick={printProposal} aria-label="Print itinerary proposal">Print</button></div><label className="disha-proposal-title">Proposal title<input value={draftTitle} onChange={event=>setDraftTitle(event.target.value)}/></label>{draftDays.map((day,index)=><article className="disha-itinerary-day" key={day.id}><span>{String(index+1).padStart(2,"0")}</span><div className="disha-day-editor">{routeStops.length>0&&<label className="disha-day-stop-label">Destination stop<select aria-label={"Destination for "+day.day} value={day.stopId||""} onChange={event=>updateDraftDay(day.id,"stopId",event.target.value)}><option value="">Unassigned</option>{routeStops.map((stop,index)=><option key={stop.id} value={stop.id}>{index+1}. {stop.name}</option>)}</select></label>}<input aria-label={day.day+" title"} value={day.title} onChange={event=>updateDraftDay(day.id,"title",event.target.value)}/><textarea aria-label={day.day+" details"} value={day.detail} rows={2} onChange={event=>updateDraftDay(day.id,"detail",event.target.value)}/><div className="disha-day-tools"><button type="button" disabled={index===0} onClick={()=>moveDraftDay(index,-1)}>Move up</button><button type="button" disabled={index===draftDays.length-1} onClick={()=>moveDraftDay(index,1)}>Move down</button><button type="button" onClick={()=>removeDraftDay(day.id)}>Remove</button></div></div></article>)}<div className="disha-proposal-actions"><button type="button" onClick={addDraftDay}>+ Add day</button><button type="button" onClick={printProposal}>Print proposal</button></div><small className="disha-proposal-note">This is a planning draft, not a confirmed itinerary, quotation or reservation.</small><button type="button" className="disha-review-trigger" onClick={()=>setShowReview(value=>!value)}>{showReview?"Hide proposal review":"Review complete trip proposal"} <ArrowRight size={14}/></button>{showReview&&<section className="disha-proposal-review"><div className="disha-review-top"><div><small>YOUR TRIP AT A GLANCE</small><h3>{draftTitle}</h3></div><span>Draft</span></div><div className="disha-review-stats"><div><small>Travellers</small><strong>{travellers} adults · {children} children</strong></div><div><small>Travel period</small><strong>{travelMonth||"To be decided"}</strong></div><div><small>Budget / person</small><strong>{budget}</strong></div><div><small>Duration preference</small><strong>{tripLength}</strong></div></div><div className="disha-review-route"><strong>Route overview</strong>{routeStops.length?routeStops.map((stop,index)=><div key={stop.id}><span>{index+1}</span><b>{stop.name}</b><small>{stop.days} planned days</small></div>):<p>Destinations to be decided with the travel team.</p>}</div><div className="disha-review-schedule"><strong>Day-by-day schedule</strong>{draftDays.length?draftDays.map((day,index)=><div key={day.id}><span>Day {index+1}</span><section><b>{day.title||"Untitled activity"}</b><small>{routeStops.find(stop=>stop.id===day.stopId)?.name||"Destination not assigned"}</small><p>{day.detail}</p></section></div>):<p>No daily activities added yet.</p>}</div><div className="disha-review-budget"><strong>Budget planning</strong><p>{budget==="Flexible"?"No budget range selected.":budget+" per person (selected planning range)."}</p><small>No total is calculated because prices, taxes, rooming and inclusions require a confirmed quotation.</small></div><div className="disha-review-actions"><button type="button" onClick={printProposal}>Print trip proposal</button><a href={waUrl||"https://wa.me/919895210343"} target="_blank" rel="noreferrer">Send proposal enquiry on WhatsApp <WhatsappLogo size={15}/></a></div><small className="disha-proposal-note">Review is based on your current browser-session inputs. It is not a booking, price quote or confirmed travel arrangement.</small></section>}</section>}</div>}
        </div>
        <form className="disha-composer" onSubmit={e=>{e.preventDefault();send(question);}}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask Disha anything about your trip…" aria-label="Message Disha"/><button type="submit" disabled={!question.trim()} aria-label="Send message"><PaperPlaneTilt size={18}/></button></form>
        <div className="disha-footer-actions"><button onClick={()=>{onEnquire(null,"Trip brief from Disha planner:\n"+(destination||"Destination to be discussed")+"\nTraveller type: "+travellerGroup+"\nTravel style: "+travelStyle+"\nAdults: "+travellers+"; children: "+children+"\nDuration: "+tripLength+"\nInterests: "+interest+"\nBudget: "+budget+"\nTravel period: "+(travelMonth||"Flexible")+"\nRoute: "+routeStops.map(stop=>stop.name+" ("+stop.days+" days)").join(" → ")+"\nDaily plan: "+draftDays.map((day,index)=>{const stop=routeStops.find(item=>item.id===day.stopId);return "Day "+(index+1)+" - "+(stop?.name||"Unassigned")+": "+day.title+" — "+day.detail;}).join(" | "));setOpen(false);}}><Airplane size={16}/> Custom trip enquiry</button>{waUrl?<a href={waUrl} target="_blank" rel="noreferrer"><WhatsappLogo size={17}/> Talk to a person</a>:<a href={"https://wa.me/919895210343?text="+waText} target="_blank" rel="noreferrer"><WhatsappLogo size={17}/> Talk to a person</a>}</div>
        <p className="disha-disclaimer">Disha uses the current demo travel catalogue. It does not confirm live prices, availability, bookings, visa rules or payments.</p>
      </>}
    </section>}
  </>;
}
