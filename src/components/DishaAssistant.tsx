import { useEffect, useMemo, useRef, useState } from "react";
import { Airplane, ArrowRight, ChatCircleDots, Compass, MapPin, PaperPlaneTilt, X, WhatsappLogo, CalendarBlank, Users, Wallet, Sparkle, Minus, ArrowsOutCardinal } from "@phosphor-icons/react";
import { destinations, tours, type Tour } from "../data";
import { formatTripBrief, type TripBrief } from "../types/tripBrief";
import { parseDishaMessage } from "../lib/dishaIntentParser";
import { getTranslations } from "../i18n";

type Props = { locale: string; onTour: (tour: Tour) => void; onNavigate: (view: string) => void; onEnquire: (tour?: Tour | null, brief?: TripBrief) => void; initialContext?: Record<string,string> | null };
type Message = { role: "disha" | "traveller"; text: string };
type DraftDay = { id: string; day: string; title: string; detail: string; stopId?: string };
type RouteStop = { id: string; name: string; days: number };
type StoredDishaDraft = { version: 1; savedAt: string; destination: string; routeStops: RouteStop[]; travelStyle: string; travellerGroup: string; travellers: string; children: string; tripLength: string; interest: string; budget: string; budgetPerPerson: string; budgetScenario: string; travelMonth: string; startDate: string; endDate: string; dateFlexibility: string; draftDays: DraftDay[]; draftTitle: string };
const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");
const budgetAllocation = [
  { label: "Accommodation", share: 35, note: "Stays and room preferences" },
  { label: "Transport", share: 25, note: "Local transfers and intercity travel" },
  { label: "Food", share: 15, note: "Meals beyond included items" },
  { label: "Experiences", share: 15, note: "Guides, entries and activities" },
  { label: "Flexibility reserve", share: 10, note: "A buffer for changes and incidentals" },
];

export default function DishaAssistant({ locale, onTour, onNavigate, onEnquire, initialContext }: Props) {
  const t = getTranslations(locale);
  const [open,setOpen]=useState(false);
  const [readinessDone,setReadinessDone]=useState<string[]>(()=>{try{const value=window.localStorage.getItem("happy-holidays-asia:disha-readiness:v1");const parsed=value?JSON.parse(value):[];return Array.isArray(parsed)?parsed.filter((item):item is string=>typeof item==="string"):[];}catch{return [];}});
  const toggleReadiness=(id:string)=>setReadinessDone(previous=>{const next=previous.includes(id)?previous.filter(item=>item!==id):[...previous,id];try{window.localStorage.setItem("happy-holidays-asia:disha-readiness:v1",JSON.stringify(next));}catch{}return next;});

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
  const [budgetPerPerson,setBudgetPerPerson]=useState("35000");
  const [budgetScenario,setBudgetScenario]=useState("balanced");
  const [travelMonth,setTravelMonth]=useState("");
  const [startDate,setStartDate]=useState("");
  const [endDate,setEndDate]=useState("");
  const [dateFlexibility,setDateFlexibility]=useState("flexible-3");
  const [question,setQuestion]=useState("");
  const [messages,setMessages]=useState<Message[]>([{role:"disha",text:t.dishaWelcome}]);
  useEffect(()=>{setMessages(previous=>previous.length===1&&previous[0].role==="disha"?[{role:"disha",text:t.dishaWelcome}]:previous);},[t.dishaWelcome]);
  const [showPlanner,setShowPlanner]=useState(true);
  const [matches,setMatches]=useState<Tour[]|null>(null);
  const [comparisonIds,setComparisonIds]=useState<string[]>([]);
  const [draftDays,setDraftDays]=useState<DraftDay[]>([]);
  const [draftTitle,setDraftTitle]=useState("My travel proposal");
  const [savedDraft,setSavedDraft]=useState<{savedAt:string}|null>(null);
  const [draftStorageMessage,setDraftStorageMessage]=useState("");
  const [showReview,setShowReview]=useState(false);
  const [position,setPosition]=useState<{x:number;y:number}|null>(null);
  const dragRef=useRef<{dx:number;dy:number}|null>(null);
  const panelRef=useRef<HTMLElement>(null);
  const messagesRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{messagesRef.current?.scrollTo({top:messagesRef.current.scrollHeight,behavior:"smooth"});},[messages]);
  useEffect(()=>{try{const raw=window.localStorage.getItem("happy-holidays-asia:disha-draft:v1");if(!raw)return;const parsed=JSON.parse(raw) as Partial<StoredDishaDraft>;if(parsed.version===1&&typeof parsed.savedAt==="string"&&Array.isArray(parsed.routeStops)&&Array.isArray(parsed.draftDays))setSavedDraft({savedAt:parsed.savedAt});}catch{setDraftStorageMessage("A saved draft could not be read on this device.");}},[]);
  useEffect(()=>{if(!initialContext)return;setOpen(true);setMinimized(false);setShowPlanner(true);if(initialContext.travellers){const raw=initialContext.travellers.toLowerCase();const normalized=raw.includes("family")?"Family":raw.includes("solo")?"Solo":raw.includes("group")||raw.includes("institution")?"Group":raw.includes("couple")?"Couple":raw.includes("friend")?"Friends":"Not specified";setTravellerGroup(normalized);}if(initialContext.destination)setDestination(initialContext.destination);if(initialContext.route){const route=initialContext.route.split("→").map(name=>name.trim()).filter(Boolean);const totalDays=Number(initialContext.duration?.match(/\d+/)?.[0]||route.length*2);setRouteStops(route.map((name,index)=>({id:"planner-"+index+"-"+name,name,days:Math.max(1,Math.floor(totalDays/Math.max(1,route.length)))})));}if(initialContext.duration){const totalDays=Number(initialContext.duration.match(/\d+/)?.[0]||0);setTripLength(totalDays>=7?"7+ days":totalDays>=4?"4–6 days":totalDays>0?"1–3 days":"Any duration");}if(initialContext.adults)setTravellers(initialContext.adults);if(initialContext.children)setChildren(initialContext.children);if(initialContext.mood){if(initialContext.mood==="Rest & recharge")setInterest("Relaxation");else if(initialContext.mood==="Adventure"){setTravelStyle("Adventure");setInterest("Adventure");}else if(initialContext.mood==="Culture & food")setInterest("Culture & food");else if(initialContext.mood==="Nature & outdoors")setInterest("Nature & outdoors");else setInterest("A little of everything");}if(initialContext.budget)setBudget(initialContext.budget);if(initialContext.when)setTravelMonth(initialContext.when);setMessages(previous=>[...previous,{role:"disha",text:"I’ve brought your Holiday Matchmaker preferences into this conversation. Traveller type: "+(initialContext.travellers||"Not specified")+". Travel mood: "+(initialContext.mood||"Open to ideas")+". Budget: "+(initialContext.budget||"Flexible")+". Travel period: "+(initialContext.when||"Not decided")+". "+(initialContext.tourTitle?"You are exploring "+initialContext.tourTitle+". ":"")+(initialContext.comparison?"Your shortlisted comparison: "+initialContext.comparison+". ":"")+(initialContext.route?"Your proposed route: "+initialContext.route+". ":"")+(initialContext.duration?"Trip duration: "+initialContext.duration+". ":"")+(initialContext.itinerary?"Draft itinerary: "+initialContext.itinerary+". ":"")+(initialContext.interests?"Additional interests: "+initialContext.interests+". ":"")+"We can now refine destinations, route and daily plans."}]);},[initialContext]);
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
  const destinationRecommendations = useMemo(() => {
    const interestTerms: Record<string,string[]> = {
      "Nature & outdoors":["nature","mountain","forest","backwater","valley","outdoor","island","lake"],
      "Culture & food":["culture","food","heritage","temple","history","local","city","tradition"],
      "Relaxation":["slow","relax","beach","island","spa","lake","retreat"],
      "Adventure":["adventure","trek","hiking","bike","mountain","outdoor","road"],
      "A little of everything":[]
    };
    const terms=interestTerms[interest]||[];
    return destinations.map(place=>{
      const catalogueTours=tours.filter(t=>t.country.toLowerCase()===place.country.toLowerCase());
      const text=[place.name,place.country,place.note,...catalogueTours.flatMap(t=>[t.title,t.summary,t.category,...t.highlights])].join(" ").toLowerCase();
      const matched=terms.filter(term=>text.includes(term));
      const budgetFits=catalogueTours.filter(t=>budget==="Flexible"||(budget==="Under ₹15,000"&&t.price<15000)||(budget==="₹15,000–₹35,000"&&t.price>=15000&&t.price<=35000)||(budget==="₹35,000–₹75,000"&&t.price>35000&&t.price<=75000)||(budget==="₹75,000+"&&t.price>75000));
      const styleFits=catalogueTours.filter(t=>travelStyle==="Any style"||t.category.toLowerCase().includes(travelStyle.toLowerCase())||(travelStyle==="Adventure"&&/bike|adventure|nature/i.test(t.title+" "+t.summary)));
      const durationFits=catalogueTours.filter(t=>{const days=Number((t.duration.match(/\d+/)||[])[0]||0);return tripLength==="Any duration"||(tripLength==="1–3 days"&&days>=1&&days<=3)||(tripLength==="4–6 days"&&days>=4&&days<=6)||(tripLength==="7+ days"&&days>=7);});
      const score=matched.length*3+(budgetFits.length?2:0)+(styleFits.length?2:0)+(durationFits.length?1:0)+(catalogueTours.length?1:0);
      const reason=matched.length? "Matches your "+interest.toLowerCase()+" interests":budgetFits.length? "Has sample journeys in your budget range":"Explore this destination's sample experiences";
      return {...place,catalogueTours,score,reason};
    }).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name)).slice(0,3);
  },[interest,budget,travelStyle,tripLength]);
  const activitySuggestions = useMemo(() => {
    const requested=destination.split(",").map(value=>value.trim().toLowerCase()).filter(Boolean);
    const sourceTours=tours.filter(tour=>!requested.length||requested.some(place=>tour.country.toLowerCase()===place||tour.location.toLowerCase().includes(place)||tour.title.toLowerCase().includes(place)));
    const terms:Record<string,string[]>={"Nature & outdoors":["nature","mountain","forest","backwater","valley","outdoor","lake","tea","trail"],"Culture & food":["culture","food","heritage","temple","history","local","market","village","walk"],"Relaxation":["slow","relax","beach","island","spa","lake","quiet","leisure"],"Adventure":["adventure","trek","hiking","bike","mountain","outdoor","ride"],"A little of everything":[]};
    const interestTerms=terms[interest]||[];
    const candidates=sourceTours.flatMap(tour=>[
      ...tour.highlights.map((title,index)=>({id:tour.id+"-highlight-"+index,title,detail:tour.summary,source:tour.title,destination:tour.location,tourId:tour.id})),
      ...tour.itinerary.map((day,index)=>({id:tour.id+"-day-"+index,title:day.title,detail:day.detail,source:tour.title,destination:tour.location,tourId:tour.id}))
    ]);
    const seen=new Set<string>();
    const travellerTerms:Record<string,string[]>={"Family":["family","child","children","wildlife","beach","gentle","easy","cultural"],"Solo":["walk","market","food","culture","local","trek","museum"],"Couple":["sunset","beach","scenic","romantic","dining","cruise","relax"],"Friends":["adventure","night","food","trek","bike","water","outdoor"]};
    const groupTerms=travellerTerms[travellerGroup]||[];
    return candidates.map(item=>{
      const searchable=(item.title+" "+item.detail).toLowerCase();
      const interestScore=interestTerms.filter(term=>searchable.includes(term)).length;
      const travellerScore=groupTerms.filter(term=>searchable.includes(term)).length;
      const matchedStop=routeStops.find(stop=>item.destination.toLowerCase().includes(stop.name.toLowerCase())||stop.name.toLowerCase().includes(item.destination.toLowerCase()));
      const routeScore=matchedStop?3:0;
      const score=interestScore*2+travellerScore+routeScore;
      const reason=matchedStop?"Matches your "+matchedStop.name+" route stop":travellerScore?"Includes themes that may suit "+travellerGroup.toLowerCase()+" travellers":interestScore?"Matches your "+interest.toLowerCase()+" interest":"A sample idea to explore";
      return {...item,score,matchedStopId:matchedStop?.id,matchReason:reason};
    }).filter(item=>{
      const key=item.title.toLowerCase();if(seen.has(key))return false;seen.add(key);return true;
    }).sort((left,right)=>right.score-left.score).slice(0,6);
  },[destination,interest,travellerGroup,routeStops]);
  const tripFeasibility = useMemo(() => {
    const plannedDays=routeStops.reduce((sum,stop)=>sum+Math.max(1,Number(stop.days)||1),0);
    const counts=new Map<number,number>();
    const findings:{kind:"warning"|"info";title:string;detail:string}[]=[];
    if(!routeStops.length)findings.push({kind:"info",title:"Route not set",detail:"Add destination stops with planned day counts to review the pacing of your trip."});
    if(startDate&&endDate){
      const start=Date.parse(startDate+"T00:00:00Z"),end=Date.parse(endDate+"T00:00:00Z");
      const selectedDays=Math.round((end-start)/86400000)+1;
      if(!Number.isFinite(selectedDays)||selectedDays<1)findings.push({kind:"warning",title:"Travel dates need review",detail:"Choose a return date on or after your departure date."});
      else if(plannedDays&&selectedDays!==plannedDays)findings.push({kind:"warning",title:"Route duration differs from travel dates",detail:"Your selected dates cover "+selectedDays+" calendar days, but your route allocates "+plannedDays+". Fit the route to dates or adjust destination day counts. Travel time is not yet accounted for."});
    }
    if(!draftDays.length)findings.push({kind:"info",title:"No activities added yet",detail:"Add experiences from discovery or create itinerary days to check your daily workload."});
    draftDays.forEach((day,index)=>{
      const dayNumber=Number(day.day.match(/\d+/)?.[0]||index+1);
      counts.set(dayNumber,(counts.get(dayNumber)||0)+1);
      if(!day.stopId||!routeStops.some(stop=>stop.id===day.stopId))findings.push({kind:"warning",title:day.title||"Activity "+(index+1)+" is unassigned",detail:"Choose a destination stop so this activity has a clear place in your route."});
      if(plannedDays&&dayNumber>plannedDays)findings.push({kind:"warning",title:"Day "+dayNumber+" is outside the route duration",detail:"Your route currently allows "+plannedDays+" planned days. Re-sequence the itinerary or extend a stop."});
    });
    const overloaded=[...counts.entries()].filter(([,count])=>count>3);
    overloaded.forEach(([day,count])=>findings.push({kind:"warning",title:"Day "+day+" may be too busy",detail:count+" activities are assigned to one day. Consider moving one or keeping flexible time."}));
    if(plannedDays&&draftDays.length&&counts.size<plannedDays)findings.push({kind:"info",title:"Flexible time remains",detail:(plannedDays-counts.size)+" planned day(s) have no listed activity. That may be intentional for rest, transfers or independent exploration."});
    if(plannedDays&&tripLength==="1–3 days"&&plannedDays>3)findings.push({kind:"warning",title:"Route exceeds selected duration",detail:"The route has "+plannedDays+" planned days, while the selected duration is 1–3 days."});
    if(plannedDays&&tripLength==="4–6 days"&&(plannedDays<4||plannedDays>6))findings.push({kind:"warning",title:"Route and duration differ",detail:"The route has "+plannedDays+" planned days, outside the selected 4–6 day range."});
    if(plannedDays&&tripLength==="7+ days"&&plannedDays<7)findings.push({kind:"warning",title:"Route is shorter than selected duration",detail:"The route has "+plannedDays+" planned days, while the selected duration is 7+ days."});
    return {plannedDays,activityCount:draftDays.length,findings,hasWarnings:findings.some(item=>item.kind==="warning")};
  },[routeStops,draftDays,tripLength,startDate,endDate]);
  const seasonalTravelGuide = useMemo(() => {
    const dateLabel=startDate&&endDate?new Date(startDate+"T12:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})+" – "+new Date(endDate+"T12:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):travelMonth||"Dates not selected";
    const essentials=["Check the destination’s official weather outlook close to departure; pack for the forecast, not the month alone.","Confirm seasonal access, local holidays, attraction opening days and transport schedules with official providers.","Keep travel insurance, identification, prescriptions and emergency contacts accessible; check entry requirements for every traveller."];
    const styleItems=travelStyle==="Bike tours"?["Certified helmet and riding protection suited to the route.","Rain layer, gloves, eye protection and a compact repair/first-aid kit."]:travelStyle==="Adventure"?["Activity-appropriate footwear and layered clothing.","Sun protection, refillable water bottle and any operator-required safety equipment."]:travelStyle==="Pilgrimage"?["Modest, site-appropriate clothing and comfortable walking footwear.","Check temple/shrine dress rules, footwear storage, queue arrangements and festival calendars."]:travellerGroup==="Family"?["Spare clothing, child-appropriate sun/rain protection and familiar essentials.","Check family room arrangements, child policies, meal options and the nearest medical facilities."]:["Comfortable walking footwear and versatile layers.","A compact day bag, sun protection and a light rain layer where relevant."];
    return {dateLabel,essentials,styleItems,month:travelMonth||"Set a travel period to personalise this checklist"};
  },[startDate,endDate,travelMonth,travelStyle,travellerGroup]);
  const readinessTasks = useMemo(() => {
    const tasks=[
      {id:"documents",title:"Check travel documents and entry rules",detail:"Verify passport validity, visas, permits and entry conditions for every destination and traveller.",group:"Before booking"},
      {id:"reservations",title:"Reconfirm stays and transport",detail:"Check names, dates, pickup points, baggage rules, cancellation terms and contact details with each provider.",group:"Before departure"},
      {id:"insurance",title:"Review travel insurance",detail:"Confirm medical, cancellation and activity coverage, including exclusions and emergency assistance.",group:"Before departure"},
      {id:"money",title:"Prepare payments and emergency funds",detail:"Carry a suitable mix of payment methods, check fees and keep a secure backup for essential expenses.",group:"Before departure"},
      {id:"connectivity",title:"Set up connectivity and offline access",detail:"Arrange roaming or an eSIM, download offline maps, and keep important confirmations available offline.",group:"Before departure"},
      {id:"health",title:"Prepare health essentials",detail:"Pack regular medication in original packaging, check destination health advice and keep prescriptions accessible.",group:"Before departure"},
      {id:"weather",title:"Recheck weather and local operating updates",detail:"Check official forecasts, local advisories, closures and opening days shortly before each travel leg.",group:"Close to travel"}
    ];
    if(travellerGroup==="Family")tasks.push({id:"family",title:"Confirm family-specific arrangements",detail:"Check child travel documents, room occupancy, meal needs, child policies and any required child seats.",group:"Family"});
    if(travellerGroup==="Solo")tasks.push({id:"solo",title:"Share your route and emergency contacts",detail:"Leave a trusted contact your itinerary, accommodation details and a simple check-in plan.",group:"Solo travel"});
    if(travelStyle==="Bike tours")tasks.push({id:"riding",title:"Verify riding documents and protective gear",detail:"Confirm licence and permit requirements, operator safety standards, helmet fit and insurance for riding.",group:"Activity-specific"});
    if(travelStyle==="Adventure")tasks.push({id:"adventure",title:"Confirm activity requirements",detail:"Check operator credentials, required equipment, fitness or age limits and weather cancellation policies.",group:"Activity-specific"});
    if(travelStyle==="Pilgrimage")tasks.push({id:"pilgrimage",title:"Check site-specific visitor rules",detail:"Confirm dress codes, footwear rules, registration, queue systems and special event restrictions.",group:"Activity-specific"});
    return tasks;
  },[travellerGroup,travelStyle]);
  const readinessProgress = readinessTasks.length?Math.round(readinessTasks.filter(task=>readinessDone.includes(task.id)).length/readinessTasks.length*100):0;
  const comparisonTours = useMemo(() => comparisonIds.map(id=>tours.find(tour=>tour.id===id)).filter((tour):tour is Tour=>Boolean(tour)),[comparisonIds]);
  const toggleComparison = (tour:Tour) => setComparisonIds(previous=>previous.includes(tour.id)?previous.filter(id=>id!==tour.id):previous.length<3?[...previous,tour.id]:previous);
  const send=(text:string)=>{
    const value=text.trim();
    if(!value)return;
    setMessages(previous=>[...previous,{role:"traveller",text:value}]);
    setQuestion("");
    const intent=parseDishaMessage(value,destinations.map(item=>item.name));
    const updates:string[]=[];

    if(intent.addStop){
      const name=intent.addStop;
      if(routeStops.some(stop=>stop.name.toLowerCase()===name.toLowerCase())){
        updates.push(name+" is already in your route");
      }else{
        const next=[...routeStops,{id:"stop-"+Date.now(),name,days:2}];
        setRouteStops(next);
        setDestination(next.map(stop=>stop.name).join(", "));
        updates.push("added "+name+" as a two-day route stop");
      }
    }else if(intent.removeStop){
      const next=routeStops.filter(stop=>stop.name.toLowerCase()!==intent.removeStop?.toLowerCase());
      if(next.length===routeStops.length)updates.push("could not find "+intent.removeStop+" in your current route");
      else{setRouteStops(next);setDestination(next.map(stop=>stop.name).join(", "));updates.push("removed "+intent.removeStop+" from your route");}
    }else if(intent.updateStopDays){
      const target=routeStops.find(stop=>stop.name.toLowerCase()===intent.updateStopDays?.name.toLowerCase());
      if(!target)updates.push("could not find "+intent.updateStopDays.name+" in your route");
      else{
        const next=routeStops.map(stop=>stop.id===target.id?{...stop,days:intent.updateStopDays!.days}:stop);
        setRouteStops(next);
        updates.push("set "+target.name+" to "+intent.updateStopDays.days+" days");
      }
    }else if(intent.moveStop){
      const from=routeStops.findIndex(stop=>stop.name.toLowerCase()===intent.moveStop?.name.toLowerCase());
      const to=routeStops.findIndex(stop=>stop.name.toLowerCase()===intent.moveStop?.before.toLowerCase());
      if(from<0||to<0)updates.push("could not match both places in your current route");
      else{
        const next=[...routeStops];
        const [moving]=next.splice(from,1);
        next.splice(next.findIndex(stop=>stop.id===routeStops[to].id),0,moving);
        setRouteStops(next);
        setDestination(next.map(stop=>stop.name).join(", "));
        updates.push("moved "+moving.name+" before "+routeStops[to].name);
      }
    }else if(intent.setDestination){
      const name=intent.setDestination;
      setDestination(name);
      setRouteStops([{id:"stop-"+Date.now(),name,days:2}]);
      setMatches(null);
      updates.push("changed your destination to "+name);
    }else if(intent.destinations.length){
      const names=intent.destinations;
      setDestination(names.join(", "));
      setRouteStops(names.map((name,index)=>({id:"stop-"+index+"-"+name,name,days:2})));
      setMatches(tours.filter(tour=>names.some(name=>{
        const match=destinations.find(item=>item.name===name);
        return [tour.location,tour.title,tour.country].join(" ").toLowerCase().includes(name.toLowerCase())||tour.country.toLowerCase()===match?.country.toLowerCase();
      })).slice(0,3));
      updates.push("added "+names.join(" and ")+" to your route");
    }

    if(intent.travellerGroup){setTravellerGroup(intent.travellerGroup);updates.push("set traveller type to "+intent.travellerGroup);}
    if(intent.adults){setTravellers(intent.adults);updates.push("set adults to "+intent.adults);}
    if(intent.children!==undefined){setChildren(intent.children);updates.push("set children to "+intent.children);}
    if(intent.tripLength){setTripLength(intent.tripLength);updates.push("set trip length to "+intent.tripLength);}
    if(intent.budget){setBudget(intent.budget);updates.push("set budget range to "+intent.budget);}
    if(intent.budgetPerPerson){setBudgetPerPerson(intent.budgetPerPerson);updates.push("set budget per person to ₹"+Number(intent.budgetPerPerson).toLocaleString("en-IN"));}
    if(intent.travelStyle){setTravelStyle(intent.travelStyle);updates.push("set travel style to "+intent.travelStyle);}
    if(intent.interest){setInterest(intent.interest);updates.push("set interests to "+intent.interest);}
    if(intent.startDate){setStartDate(intent.startDate);updates.push("set departure date to "+intent.startDate);}
    if(intent.endDate){setEndDate(intent.endDate);updates.push("set return date to "+intent.endDate);}
    if(intent.startDate&&intent.endDate&&!intent.dateFlexibility)setDateFlexibility("exact");
    if(intent.dateFlexibility){setDateFlexibility(intent.dateFlexibility);updates.push("updated date flexibility");}

    if(updates.length)setShowPlanner(true);
    if(intent.resetRequest){reset();return;}
    if(intent.historyRequest){onNavigate("travel-history");setOpen(false);return;}
    if(intent.offersRequest){setMessages(previous=>[...previous,{role:"disha",text:"I’ll open the current offers page. Offer terms and availability should be confirmed with the travel team."}]);onNavigate("offers");setOpen(false);return;}
    if(intent.contactRequest){setMessages(previous=>[...previous,{role:"disha",text:"I’ll open an enquiry so the travel team can follow up. Your request is not sent until you submit the enquiry form."}]);onEnquire(null,currentTripBrief);setOpen(false);return;}
    if(intent.compareRequest){
      const candidates=matches?.length?matches:tours.filter(tour=>routeStops.some(stop=>[tour.location,tour.title,tour.country].join(" ").toLowerCase().includes(stop.name.toLowerCase())));
      if(candidates.length>=2){setComparisonIds(candidates.slice(0,3).map(tour=>tour.id));setShowPlanner(true);setMessages(previous=>[...previous,{role:"disha",text:"I’ve added "+Math.min(candidates.length,3)+" sample journeys to your comparison. Review the catalogue details below; prices and ratings are illustrative demo data."}]);return;}
      setMessages(previous=>[...previous,{role:"disha",text:"I can compare up to three sample journeys. Add another destination or choose more journeys from the results, then ask me to compare them."}]);setShowPlanner(true);return;
    }
    if(intent.helpRequest){setShowPlanner(true);setMessages(previous=>[...previous,{role:"disha",text:"I can help you discover destinations and sample journeys, build a multi-stop route, adjust traveller numbers and dates, set a budget, rank experiences, arrange an editable day-by-day draft, check route pacing, compare up to three sample journeys, and prepare an enquiry. Try “Plan Kerala for 4 adults”, “add Bali to my route”, “compare my journeys”, “show offers”, or “talk to a travel specialist”. I can’t confirm live prices, availability, visa rules or bookings."}]);return;}
    if(intent.buildPlan&&!updates.length){buildPlan();return;}

    const extra:string[]=[];
    if(intent.dateQuestion)extra.push(intent.startDate?"What return date should I use? Send both dates as YYYY-MM-DD or DD/MM/YYYY.":"Send your departure and return dates as YYYY-MM-DD or DD/MM/YYYY so I can update the planner.");
    if(intent.budgetQuestion)extra.push("What budget per person would feel comfortable? Send an amount such as ₹50,000 or choose a range in the planner.");
    if(intent.safetyQuestion)extra.push("Visa rules, weather, transport, bookings and safety details change by nationality, date and local conditions. I can prepare the checks, but current requirements must be verified with official sources or our travel specialist.");
    if(updates.length){
      const summary="I’ve updated your trip: "+updates.join("; ")+". Review the planner below. You can keep changing it here or use the controls directly.";
      setMessages(previous=>[...previous,{role:"disha",text:[summary,...extra].join(" ")}]);
      return;
    }
    if(extra.length){setShowPlanner(true);setMessages(previous=>[...previous,{role:"disha",text:extra.join(" ")}]);return;}
    setShowPlanner(true);
    setMessages(previous=>[...previous,{role:"disha",text:"I can update your route, stop durations, traveller group, trip length, budget, interests and travel dates from a message. Try “add Bali to my route”, “set Kerala to 3 days”, or “4 adults, ₹50,000 per person, 10/03/2027 to 16/03/2027”."}]);
  };
  useEffect(()=>{if(!matches?.length)return;const selected=matches[0];setDraftTitle(selected.title+" · "+selected.duration);setDraftDays(selected.itinerary.map((day,index)=>({id:selected.id+"-"+index+"-"+day.day,day:day.day,title:day.title,detail:day.detail,stopId:routeStops[0]?.id})));},[matches]);
  const syncRouteStops=(value:string)=>{setDestination(value);setRouteStops(value.split(",").map(name=>name.trim()).filter(Boolean).map((name,index)=>({id:"stop-"+index+"-"+name,name,days:2})));};
  const addRouteStop=()=>{const name=newStop.trim();if(!name)return;const next=[...routeStops,{id:"stop-"+Date.now(),name,days:2}];setRouteStops(next);setDestination(next.map(stop=>stop.name).join(", "));setNewStop("");};
  const updateRouteStop=(id:string,field:"name"|"days",value:string)=>setRouteStops(previous=>{const next=previous.map(stop=>stop.id===id?{...stop,[field]:field==="days"?Math.max(1,Math.min(30,Number(value)||1)):value}:stop);setDestination(next.map(stop=>stop.name).filter(Boolean).join(", "));return next;});
  const moveRouteStop=(index:number,direction:-1|1)=>setRouteStops(previous=>{const target=index+direction;if(target<0||target>=previous.length)return previous;const next=[...previous];[next[index],next[target]]=[next[target],next[index]];setDestination(next.map(stop=>stop.name).join(", "));return next;});
  const removeRouteStop=(id:string)=>setRouteStops(previous=>{const next=previous.filter(stop=>stop.id!==id);setDestination(next.map(stop=>stop.name).join(", "));return next;});
  const moveDraftDay=(index:number,direction:-1|1)=>setDraftDays(previous=>{const target=index+direction;if(target<0||target>=previous.length)return previous;const next=[...previous];[next[index],next[target]]=[next[target],next[index]];return next.map((day,i)=>({...day,day:"Day "+(i+1)}));});
  const sequenceDraftByRoute=()=>{
    if(!routeStops.length||!draftDays.length)return;
    const totalDays=routeStops.reduce((sum,stop)=>sum+Math.max(1,stop.days),0);
    const stopForDay=(dayNumber:number)=>{
      let cumulative=0;
      for(const stop of routeStops){cumulative+=Math.max(1,stop.days);if(dayNumber<=cumulative)return stop;}
      return routeStops[routeStops.length-1];
    };
    const sequenced=draftDays.map((day,index)=>{
      const dayNumber=Math.min(totalDays,Math.floor(index*totalDays/Math.max(1,draftDays.length))+1);
      const stop=stopForDay(dayNumber);
      return {...day,day:"Day "+dayNumber,stopId:stop.id};
    }).sort((left,right)=>Number(left.day.match(/\d+/)?.[0]||0)-Number(right.day.match(/\d+/)?.[0]||0));
    setDraftDays(sequenced);
    setMessages(previous=>[...previous,{role:"disha",text:"I’ve arranged your selected experiences across "+totalDays+" planned days, following your destination order and each stop’s duration. You can still move or edit any day."}]);
  };
  const fitRouteToDates=()=>{
    if(!startDate||!endDate||!routeStops.length)return;
    const start=Date.parse(startDate+"T00:00:00Z"),end=Date.parse(endDate+"T00:00:00Z");
    const totalDays=Math.round((end-start)/86400000)+1;
    if(!Number.isFinite(totalDays)||totalDays<1){setDraftStorageMessage("Choose a valid return date after your departure date.");return;}
    if(totalDays<routeStops.length){setDraftStorageMessage("Your date window has fewer days than destination stops. Extend the dates or remove a stop before fitting the route.");return;}
    const weights=routeStops.map(stop=>Math.max(1,Number(stop.days)||1));
    const weightTotal=weights.reduce((sum,value)=>sum+value,0);
    const exact=weights.map(weight=>totalDays*weight/weightTotal);
    const allocations=exact.map(value=>Math.floor(value));
    let remaining=totalDays-allocations.reduce((sum,value)=>sum+value,0);
    exact.map((value,index)=>({index,remainder:value-Math.floor(value)})).sort((a,b)=>b.remainder-a.remainder).slice(0,remaining).forEach(item=>allocations[item.index]++);
    const nextStops=routeStops.map((stop,index)=>({...stop,days:allocations[index]}));
    setRouteStops(nextStops);
    if(draftDays.length){
      const stopForDay=(dayNumber:number)=>{let cumulative=0;for(const stop of nextStops){cumulative+=stop.days;if(dayNumber<=cumulative)return stop;}return nextStops[nextStops.length-1];};
      setDraftDays(previous=>previous.map((day,index)=>{const dayNumber=Math.min(totalDays,Math.floor(index*totalDays/Math.max(1,previous.length))+1);return {...day,day:"Day "+dayNumber,stopId:stopForDay(dayNumber).id};}).sort((a,b)=>Number(a.day.match(/\\d+/)?.[0]||0)-Number(b.day.match(/\\d+/)?.[0]||0)));
    }
    setDraftStorageMessage("Route days fitted to your selected "+totalDays+"-day date window. Review travel and rest days before confirming.");
  };
  const addDraftDay=()=>setDraftDays(previous=>[...previous,{id:"custom-"+Date.now(),day:"Day "+(previous.length+1),title:"New experience",detail:"Add your activity, transfer or free-time idea.",stopId:routeStops[0]?.id}]);
  const updateDraftDay=(id:string,field:"title"|"detail"|"stopId",value:string)=>setDraftDays(previous=>previous.map(day=>day.id===id?{...day,[field]:value||undefined}:day));
  const removeDraftDay=(id:string)=>setDraftDays(previous=>previous.filter(day=>day.id!==id).map((day,index)=>({...day,day:"Day "+(index+1)})));
  const saveTripDraft=()=>{try{const draft:StoredDishaDraft={version:1,savedAt:new Date().toISOString(),destination,routeStops,travelStyle,travellerGroup,travellers,children,tripLength,interest,budget,budgetPerPerson,budgetScenario,travelMonth,startDate,endDate,dateFlexibility,draftDays,draftTitle};window.localStorage.setItem("happy-holidays-asia:disha-draft:v1",JSON.stringify(draft));setSavedDraft({savedAt:draft.savedAt});setDraftStorageMessage("Saved on this device. Your enquiry/contact details and chat messages are not stored.");}catch{setDraftStorageMessage("Could not save this draft. Check browser storage settings and available space.");}};
  const restoreTripDraft=()=>{try{const raw=window.localStorage.getItem("happy-holidays-asia:disha-draft:v1");if(!raw){setSavedDraft(null);setDraftStorageMessage("No saved trip draft was found on this device.");return;}const draft=JSON.parse(raw) as Partial<StoredDishaDraft>;if(draft.version!==1||typeof draft.savedAt!=="string"||!Array.isArray(draft.routeStops)||!Array.isArray(draft.draftDays)||!draft.routeStops.every(stop=>stop&&typeof stop.id==="string"&&typeof stop.name==="string"&&Number.isFinite(stop.days))||!draft.draftDays.every(day=>day&&typeof day.id==="string"&&typeof day.day==="string"&&typeof day.title==="string"&&typeof day.detail==="string"))throw new Error("Invalid saved draft");setDestination(typeof draft.destination==="string"?draft.destination:"");setRouteStops(draft.routeStops);setTravelStyle(typeof draft.travelStyle==="string"?draft.travelStyle:"Any style");setTravellerGroup(typeof draft.travellerGroup==="string"?draft.travellerGroup:"Not specified");setTravellers(typeof draft.travellers==="string"?draft.travellers:"2");setChildren(typeof draft.children==="string"?draft.children:"0");setTripLength(typeof draft.tripLength==="string"?draft.tripLength:"Any duration");setInterest(typeof draft.interest==="string"?draft.interest:"A little of everything");setBudget(typeof draft.budget==="string"?draft.budget:"Flexible");setBudgetPerPerson(typeof draft.budgetPerPerson==="string"?draft.budgetPerPerson:"35000");setBudgetScenario(typeof draft.budgetScenario==="string"?draft.budgetScenario:"balanced");setTravelMonth(typeof draft.travelMonth==="string"?draft.travelMonth:"");setStartDate(typeof draft.startDate==="string"?draft.startDate:"");setEndDate(typeof draft.endDate==="string"?draft.endDate:"");setDateFlexibility(typeof draft.dateFlexibility==="string"?draft.dateFlexibility:"flexible-3");setDraftDays(draft.draftDays);setDraftTitle(typeof draft.draftTitle==="string"?draft.draftTitle:"My travel proposal");setMatches(null);setShowPlanner(true);setSavedDraft({savedAt:draft.savedAt});setDraftStorageMessage("Your saved trip has been restored.");}catch{setDraftStorageMessage("The saved draft is invalid or unavailable. Save a new draft to replace it.");}};
  const clearTripDraft=()=>{try{window.localStorage.removeItem("happy-holidays-asia:disha-draft:v1");setSavedDraft(null);setDraftStorageMessage("Saved draft removed from this device.");}catch{setDraftStorageMessage("Could not remove the saved draft.");}};
  const printProposal=()=>window.print();
  const buildPlan=()=>{
    const summary="Plan my trip: "+(destination||"Open to suggestions")+" · Traveller type: "+travellerGroup+" · "+travelStyle+" · "+travellers+" adult(s), "+children+" child(ren) · "+tripLength+" · "+interest+" · "+budget+(travelMonth?" · "+travelMonth:"")+" · Route: "+(routeStops.map(stop=>stop.name+" ("+stop.days+" days)").join(" → ")||"To be decided")+" · Daily activities: "+draftDays.map((day,index)=>{const stop=routeStops.find(item=>item.id===day.stopId);return day.day+" at "+(stop?.name||"unassigned")+": "+day.title;}).join("; ");
    setMessages(prev=>[...prev,{role:"traveller",text:summary},{role:"disha",text:filteredTours.length?"I found "+filteredTours.length+" sample journey match(es). These are catalogue examples, not live availability. Open a journey or send an enquiry and our team can confirm the details.":"I don’t see an exact match in the current demo catalogue. I can still help you request a tailor-made itinerary."}]);
    setMatches(filteredTours);
  };
  const budgetEstimate = useMemo(() => {
    const perPerson=Math.max(0,Number(budgetPerPerson)||0);
    const adults=Math.max(1,Number(travellers)||1);
    const childCount=Math.max(0,Number(children)||0);
    const groupSize=adults+childCount;
    const scenarios:Record<string,{label:string;shares:number[]}> = {
      economy:{label:"Economy",shares:[28,28,16,12,16]},
      balanced:{label:"Balanced",shares:[35,25,15,15,10]},
      comfort:{label:"Comfort",shares:[45,20,15,15,5]}
    };
    const scenario=scenarios[budgetScenario]||scenarios.balanced;
    const categories=budgetAllocation.map((item,index)=>({...item,share:scenario.shares[index],perPerson:Math.round(perPerson*scenario.shares[index]/100),group:Math.round(perPerson*groupSize*scenario.shares[index]/100)}));
    return {perPerson,groupSize,groupTotal:perPerson*groupSize,scenario:scenario.label,categories};
  },[budgetPerPerson,budgetScenario,travellers,children]);
  const budgetOptimisation = useMemo(() => {
    const bands:Record<string,{min:number;max:number}> = {
      "Under ₹15,000":{min:0,max:14999},
      "₹15,000–₹35,000":{min:15000,max:35000},
      "₹35,000–₹75,000":{min:35000,max:75000},
      "₹75,000+":{min:75000,max:Number.POSITIVE_INFINITY}
    };
    const band=bands[budget];
    const alignment=band?budgetEstimate.perPerson<band.min?"below":budgetEstimate.perPerson>band.max?"above":"within":"flexible";
    const ideas=[
      {title:"Keep dates flexible",detail:"Compare nearby departure dates and weekdays before choosing a fixed travel window.",reason:"Date flexibility can reveal different supplier offers; no saving is assumed here."},
      {title:"Compare room sharing",detail:"Ask for twin, triple and family-room options before confirming accommodation.",reason:"The right room configuration may reduce the per-person stay cost for groups."},
      {title:"Simplify intercity transfers",detail:"Review whether fewer destination changes would make the route easier to manage.",reason:"Fewer transfers can reduce logistics and time spent moving, subject to actual route pricing."},
      {title:"Mix paid and free experiences",detail:"Balance ticketed attractions with markets, walks, beaches and other no-ticket experiences.",reason:"This can protect the experiences budget without removing every paid highlight."},
      {title:"Choose local dining options",detail:"Mix local restaurants and casual meals with selected special dining experiences.",reason:"Meal choices can be adjusted without assuming a fixed per-meal saving."}
    ];
    const recommendations=[...ideas];
    if(travelStyle==="Luxury"||budgetScenario==="comfort")recommendations.unshift({title:"Protect the essentials, simplify the extras",detail:"Keep your preferred stay standard where it matters and review optional add-ons, premium transfers and paid upgrades.",reason:"This preserves the main comfort preference while creating room to adjust discretionary items."});
    if(Number(children)>0)recommendations.push({title:"Request family-specific pricing",detail:"Ask the travel team to confirm child ages, room occupancy, child fares and any family inclusions.",reason:"The current group estimate counts each child like an adult; actual supplier rules may differ."});
    if(tripLength==="7+ days")recommendations.push({title:"Review the route length",detail:"Compare the full multi-stop route with a slower version using fewer bases.",reason:"A simpler route may reduce transfer complexity; confirm any price impact with suppliers."});
    const scenarioOptions=[
      {id:"economy",label:"Economy",description:"More weight to transport and flexibility; lower accommodation share."},
      {id:"balanced",label:"Balanced",description:"Even comfort across stays, transport and experiences."},
      {id:"comfort",label:"Comfort",description:"More weight to accommodation and a smaller flexibility reserve."}
    ];
    return {alignment,band:budget,hasReference:Boolean(band),recommendations,scenarioOptions};
  },[budget,budgetEstimate.perPerson,travelStyle,budgetScenario,children,tripLength]);
  const currentTripBrief: TripBrief = {destination,travellerType:travellerGroup,travelStyle,adults:Number(travellers)||1,children:Number(children)||0,duration:tripLength,interests:interest,budget,travelPeriod:travelMonth||"Flexible",travelStartDate:startDate||undefined,travelEndDate:endDate||undefined,dateFlexibility:dateFlexibility,route:routeStops.map(stop=>({destination:stop.name,days:stop.days})),itinerary:draftDays.map((day,index)=>({day:Number(day.day.match(/\d+/)?.[0]||index+1),destination:routeStops.find(item=>item.id===day.stopId)?.name||"Unassigned",title:day.title,detail:day.detail})),comparedJourneys:initialContext?.comparison?initialContext.comparison.split("; "):[],selectedJourney:initialContext?.tourTitle};

  const exportProposal = () => {
    const escapeHtml = (value: string) => { const entities: Record<string,string> = {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","\'":"&#39;"}; return value.replace(/[&<>"\']/g, character => entities[character] || character); };
    const routeRows = currentTripBrief.route.map((stop,index) => `<li><span>${index+1}</span><div><strong>${escapeHtml(stop.destination)}</strong><small>${stop.days} planned days</small></div></li>`).join("");
    const budgetRows = budgetEstimate.categories.map(item => `<div class="budget-row"><strong>${escapeHtml(item.label)}</strong><b>${item.share}% · ₹${item.perPerson.toLocaleString("en-IN")}/person · ₹${item.group.toLocaleString("en-IN")} group</b><div class="track"><i style="width:${item.share}%"></i></div></div>`).join("");
    const dayRows = currentTripBrief.itinerary.map(day => `<article class="day"><div class="day-no">DAY ${day.day}</div><div><h3>${escapeHtml(day.title)}</h3><small>${escapeHtml(day.destination)}</small><p>${escapeHtml(day.detail)}</p></div></article>`).join("");
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(draftTitle)}</title><style>
      *{box-sizing:border-box}body{margin:0;background:#f4f7f3;color:#23372c;font:15px/1.65 "Segoe UI",Arial,sans-serif}.page{max-width:900px;margin:36px auto;padding:0 22px}.hero{padding:42px;border-radius:22px;background:#173f33;color:#fff}.brand{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#c6d8c9}.hero h1{margin:18px 0 8px;font:500 clamp(32px,6vw,52px)/1.05 Georgia,serif}.hero p{margin:0;color:#d9e5db}.tag{display:inline-block;margin-top:20px;padding:6px 11px;border:1px solid #a9c2ae;border-radius:99px;color:#e6f0e7;font-size:11px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:18px 0}.stat,.section{padding:20px;border:1px solid #e1e9e1;border-radius:16px;background:#fff}.stat small,.muted{display:block;color:#77867b;font-size:11px}.stat strong{display:block;margin-top:5px;font-size:14px}.section{margin:16px 0}.section h2{margin:0 0 16px;font:500 25px Georgia,serif}.route{display:grid;gap:10px;padding:0;list-style:none}.route li{display:flex;gap:12px;align-items:center}.route li>span{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#e9f1e9;color:#315b43;font-weight:700;font-size:11px}.route li div{display:grid}.route small,.day small{color:#77867b;font-size:11px}.day{display:grid;grid-template-columns:76px 1fr;gap:15px;padding:15px 0;border-top:1px solid #edf1ed}.day-no{color:#a56b52;font-size:10px;font-weight:800;letter-spacing:.08em}.day h3{margin:0 0 3px;font-size:15px}.day p{margin:8px 0 0;color:#637269;font-size:13px}.budget{display:grid;gap:12px}.budget-row{display:grid;grid-template-columns:1fr auto;gap:6px;font-size:12px}.track{grid-column:1/-1;height:7px;border-radius:9px;background:#e7eee7;overflow:hidden}.track i{display:block;height:100%;background:#4d7959}.note{padding:14px;border-radius:10px;background:#f4f7f3;color:#6f7e73;font-size:11px}.footer{padding:18px 4px;color:#819087;font-size:10px;text-align:center}@media(max-width:620px){.page{margin:14px auto}.hero{padding:27px 22px}.grid{grid-template-columns:1fr 1fr}.day{grid-template-columns:55px 1fr}}@media print{body{background:#fff}.page{margin:0 auto}.hero,.section,.stat{break-inside:avoid;box-shadow:none}.section{page-break-inside:avoid}}
      </style></head><body><main class="page"><header class="hero"><div class="brand">Happy Holidays Asia · Disha travel proposal</div><h1>${escapeHtml(draftTitle)}</h1><p>A thoughtful first draft, shaped around your travel preferences.</p><span class="tag">Planning draft · Not a confirmed booking</span></header>
      <section class="grid"><div class="stat"><small>Destination</small><strong>${escapeHtml(currentTripBrief.destination || "To be decided")}</strong></div><div class="stat"><small>Travellers</small><strong>${currentTripBrief.adults} adults · ${currentTripBrief.children} children</strong></div><div class="stat"><small>Travel period</small><strong>${escapeHtml(currentTripBrief.travelPeriod)}</strong></div><div class="stat"><small>Travel dates</small><strong>${escapeHtml(currentTripBrief.travelStartDate && currentTripBrief.travelEndDate ? currentTripBrief.travelStartDate + " – " + currentTripBrief.travelEndDate : "To be decided")}</strong></div><div class="stat"><small>Date flexibility</small><strong>${escapeHtml(currentTripBrief.dateFlexibility || "flexible-3")}</strong></div><div class="stat"><small>Traveller type</small><strong>${escapeHtml(currentTripBrief.travellerType)}</strong></div><div class="stat"><small>Travel style</small><strong>${escapeHtml(currentTripBrief.travelStyle)}</strong></div><div class="stat"><small>Duration preference</small><strong>${escapeHtml(currentTripBrief.duration)}</strong></div><div class="stat"><small>Interests</small><strong>${escapeHtml(currentTripBrief.interests)}</strong></div><div class="stat"><small>Budget per person</small><strong>${escapeHtml(currentTripBrief.budget)}</strong></div></section>
      <section class="section"><h2>Your route</h2>${routeRows ? `<ol class="route">${routeRows}</ol>` : '<p class="muted">Destinations to be decided with the travel team.</p>'}</section>
      <section class="section"><h2>Day-by-day outline</h2>${dayRows || '<p class="muted">Daily activities have not been added yet.</p>'}</section>
      <section class="section"><h2>Indicative budget allocation</h2><div class="budget">${budgetRows}</div><p class="note">${budgetEstimate.scenario} scenario · ₹${budgetEstimate.perPerson.toLocaleString("en-IN")} per person · ₹${budgetEstimate.groupTotal.toLocaleString("en-IN")} for ${budgetEstimate.groupSize} travellers. This allocation is an illustrative planning envelope, not a live estimate or supplier quotation. Actual costs depend on travel dates, destination, rooming, transport, inclusions, taxes and availability. Final pricing must be confirmed by the Happy Holidays Asia team.</p></section>
      <p class="footer">Prepared as a browser-session demo proposal. No reservation, availability or payment is confirmed.</p></main></body></html>`;
    const blob = new Blob([html], {type:"text/html;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeName = (draftTitle || "travel-proposal").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "travel-proposal";
    link.href = url; link.download = safeName + ".html"; document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const waText=encodeURIComponent("Hello Happy Holidays Asia, please help me plan this trip.\\n\\n"+formatTripBrief(currentTripBrief));

  const waUrl=whatsappNumber?"https://wa.me/"+whatsappNumber+"?text="+waText:null;
  const reset=()=>{setDestination("");setRouteStops([]);setNewStop("");setTravelStyle("Any style");setTravellerGroup("Not specified");setTravellers("2");setChildren("0");setTripLength("Any duration");setInterest("A little of everything");setBudget("Flexible");setTravelMonth("");setStartDate("");setEndDate("");setDateFlexibility("flexible-3");setMatches(null);setComparisonIds([]);setMessages([{role:"disha",text:"Let’s start fresh. Where would you love to go?"}]);setShowPlanner(true);};
  return <>
    {!open&&<button className="disha-launcher" onClick={()=>{setOpen(true);setMinimized(false);}}><span className="disha-launcher-icon"><Sparkle size={22}/></span><span><strong>{t.dishaAsk}</strong><small>{t.dishaCompanion}</small></span><span className="disha-online-dot"/></button>}
    {open&&<section ref={panelRef} className={"disha-panel"+(minimized?" is-minimized":"")} style={position?{left:position.x,top:position.y,right:"auto",bottom:"auto"}:undefined} aria-label={t.dishaTitle}>
      <div className="disha-header" onPointerDown={startDrag}><div className="disha-avatar"><Sparkle size={19}/></div><div className="disha-heading"><strong>Disha <span>AI</span></strong><small>{t.dishaTitle}</small></div><span className="disha-drag-hint" title={t.dishaDrag}><ArrowsOutCardinal size={15}/></span><button onClick={()=>setMinimized(v=>!v)} aria-label={minimized?t.dishaExpand:t.dishaMinimize}>{minimized?<ChatCircleDots/>:<Minus/>}</button><button onClick={()=>{setOpen(false);setPosition(null);}} aria-label={t.dishaClose}><X/></button></div>
      {!minimized&&<>
        <div className="disha-welcome-strip"><span className="disha-online-dot"/> {t.dishaPreview}</div>
        <div className="disha-chat-body">
          <div className="disha-messages" ref={messagesRef} aria-live="polite" aria-relevant="additions">{messages.map((message,index)=><div key={index} className={"disha-message "+message.role}><span>{message.role==="disha"?"D":"You"}</span><p>{message.text}</p></div>)}</div>
          <div className="disha-quick-prompts"><button onClick={()=>send("Help me plan a trip to Kerala")}>{t.dishaQuickKerala}</button><button onClick={()=>send("Show me trips within my budget")}>{t.dishaQuickBudget}</button><button onClick={()=>send("I need a custom family holiday")}>{t.dishaQuickFamily}</button></div>
          <button className="disha-planner-toggle" onClick={()=>setShowPlanner(v=>!v)}><Compass size={16}/> {showPlanner?t.dishaHidePlanner:t.dishaOpenPlanner} <ArrowRight size={15}/></button>
          {showPlanner&&<div className="disha-planner">
            {savedDraft&&<div className="disha-draft-restore-bar"><span><strong>{t.dishaTripDraftSaved}</strong><small>Available on this device</small></span><button type="button" onClick={restoreTripDraft}>{t.dishaRestoreTrip}</button></div>}
            <label><span><MapPin size={14}/> {t.dishaWhereTo}</span><input value={destination} onChange={e=>syncRouteStops(e.target.value)} placeholder="e.g. Kerala, Bali (separate with commas)" list="disha-destination-options"/><datalist id="disha-destination-options">{destinations.map(d=><option key={d.name} value={d.name}/>)}</datalist><small className="disha-field-help">{t.dishaChoosePlaces}</small>{routeStops.length>0&&<div className="disha-route-sequence"><strong>{t.dishaDestinationSequence}</strong>{routeStops.map((stop,index)=><div className="disha-route-stop" key={stop.id}><span className="disha-route-stop-number">{index+1}</span><input aria-label={"Destination stop "+(index+1)} value={stop.name} onChange={event=>updateRouteStop(stop.id,"name",event.target.value)} placeholder={t.dishaDestination}/><label>{t.dishaDays}<input aria-label={"Days at stop "+(index+1)} type="number" min="1" max="30" value={stop.days} onChange={event=>updateRouteStop(stop.id,"days",event.target.value)}/></label><div><button type="button" disabled={index===0} onClick={()=>moveRouteStop(index,-1)} aria-label="Move stop up">↑</button><button type="button" disabled={index===routeStops.length-1} onClick={()=>moveRouteStop(index,1)} aria-label="Move stop down">↓</button><button type="button" onClick={()=>removeRouteStop(stop.id)} aria-label="Remove destination">×</button></div></div>)}<small>Planning allocation: {routeStops.reduce((total,stop)=>total+stop.days,0)} days across {routeStops.length} stops. Route order is editable and does not represent verified travel times.</small></div>}<div className="disha-add-stop"><input value={newStop} onChange={event=>setNewStop(event.target.value)} placeholder={t.dishaAddDestination}/><button type="button" onClick={addRouteStop} disabled={!newStop.trim()}>{t.dishaAddStop}</button></div></label>
            <div className="disha-field-row"><label><span><Compass size={14}/> {t.dishaTravelStyle}</span><select value={travelStyle} onChange={e=>setTravelStyle(e.target.value)}>{["Any style","Holiday packages","FIT","Bike tours","Pilgrimage","Adventure","Culture & heritage"].map(x=><option key={x}>{x}</option>)}</select></label><label><span><Users size={14}/> {t.dishaAdults}</span><select value={travellers} onChange={e=>setTravellers(e.target.value)}>{["1","2","3","4","5","6","7","8","9","10+"].map(x=><option key={x}>{x}</option>)}</select></label></div>
            <div className="disha-field-row"><label><span><Users size={14}/> {t.dishaChildren}</span><select value={children} onChange={e=>setChildren(e.target.value)}>{["0","1","2","3","4","5","6"].map(x=><option key={x} value={x}>{x}</option>)}</select></label><label><span><CalendarBlank size={14}/> {t.dishaTripLength}</span><select value={tripLength} onChange={e=>setTripLength(e.target.value)}>{["Any duration","1–3 days","4–6 days","7+ days"].map(x=><option key={x}>{x}</option>)}</select></label></div>
            <div className="disha-field-row"><label><span><Compass size={14}/> {t.dishaInterests}</span><select value={interest} onChange={e=>setInterest(e.target.value)}>{["A little of everything","Nature & outdoors","Culture & food","Relaxation"].map(x=><option key={x}>{x}</option>)}</select></label><label><span><Wallet size={14}/> {t.dishaBudget}</span><select value={budget} onChange={e=>setBudget(e.target.value)}>{["Flexible","Under ₹15,000","₹15,000–₹35,000","₹35,000–₹75,000","₹75,000+"].map(x=><option key={x}>{x}</option>)}</select></label></div>
            <div className="disha-field-row"><label><span><CalendarBlank size={14}/> {t.dishaWhen}</span><input type="month" value={travelMonth} onChange={e=>setTravelMonth(e.target.value)}/></label><span className="disha-planner-note">Your preferences shape demo suggestions; final itinerary and quote are confirmed by our team.</span></div>
            <button className="disha-plan-button" onClick={buildPlan}><Sparkle size={16}/> {t.dishaFindJourneys} <ArrowRight size={16}/></button>
          </div>}
          {matches!==null&&<div className="disha-matches"><div className="disha-match-heading"><strong>{matches.length?t.dishaSuggestedJourneys:t.dishaNoMatch}</strong><button onClick={reset}>{t.dishaReset}</button></div>
            <section className="disha-activity-discovery"><div className="disha-activity-head"><div><strong>Experiences to make the journey yours</strong><p>Ideas drawn from matching sample tours and their day plans.</p></div><span>ACTIVITY IDEAS</span></div>{activitySuggestions.length?<div className="disha-activity-list">{activitySuggestions.map((activity,index)=><article className="disha-activity-item" key={activity.id}><span className="disha-activity-index">{String(index+1).padStart(2,"0")}</span><div><strong>{activity.title}</strong><p>{activity.detail}</p><small>{activity.destination} · From {activity.source}</small><span className="disha-activity-match">{activity.matchReason}</span></div><button type="button" onClick={()=>{setDraftDays(previous=>[...previous,{id:"activity-"+activity.id+"-"+previous.length,day:"Day "+(previous.length+1),title:activity.title,detail:activity.detail,stopId:activity.matchedStopId||routeStops[0]?.id}]);setMessages(previous=>[...previous,{role:"disha",text:"Added “"+activity.title+"” to your editable day-by-day proposal."}]);}}>Add to day plan <ArrowRight size={13}/></button></article>)}</div>:<p className="disha-activity-empty">Choose a destination or explore all sample journeys to discover experience ideas.</p>}<small className="disha-activity-disclaimer">These are inspiration ideas from demo itinerary content, not confirmed activity bookings or real-time operating information.</small></section>
            <section className="disha-destination-intel"><div className="disha-destination-intel-head"><div><strong>Destinations Disha recommends</strong><p>Ranked from your interests and the sample journeys in our catalogue.</p></div><span>DEMO MATCHES</span></div><div className="disha-destination-intel-grid">{destinationRecommendations.map(place=><article className="disha-destination-intel-card" key={place.name}><img src={place.image} alt={place.note}/><div className="disha-destination-intel-copy"><small>{place.country}</small><strong>{place.name}</strong><p>{place.reason}</p><span>{place.catalogueTours.length?place.catalogueTours.length+" sample journey"+(place.catalogueTours.length===1?"":"s"):"Destination discovery"}</span><button type="button" onClick={()=>{setRouteStops(previous=>{const next=previous.some(stop=>stop.name.toLowerCase()===place.name.toLowerCase())?previous:[...previous,{id:"suggested-"+place.name,name:place.name,days:2}];setDestination(next.map(stop=>stop.name).join(", "));return next;});setMatches(tours.filter(t=>t.country.toLowerCase()===place.country.toLowerCase()).slice(0,3));setMessages(previous=>[...previous,{role:"disha",text:"I’ve added "+place.name+" to your trip route. Review the sample journeys and adjust the stop duration in your planner."}]);}}>Add to my route <ArrowRight size={13}/></button></div></article>)}</div><small className="disha-destination-intel-note">Recommendations are based only on the current demo catalogue. They are not live availability, weather, visa or safety assessments.</small></section>{comparisonTours.length>0&&<section className="disha-compare"><div className="disha-compare-heading"><div><strong>Compare your shortlist</strong><p>{comparisonTours.length} of 3 sample journeys selected</p></div><button type="button" onClick={()=>setComparisonIds([])}>Clear</button></div><div className="disha-compare-table-wrap"><table className="disha-compare-table"><thead><tr><th>Compare</th>{comparisonTours.map(t=><th key={t.id}>{t.title}</th>)}</tr></thead><tbody><tr><th>Destination</th>{comparisonTours.map(t=><td key={t.id}>{t.location}</td>)}</tr><tr><th>Duration</th>{comparisonTours.map(t=><td key={t.id}>{t.duration}</td>)}</tr><tr><th>Category</th>{comparisonTours.map(t=><td key={t.id}>{t.category}</td>)}</tr><tr><th>Sample price / person</th>{comparisonTours.map(t=><td key={t.id}>₹{t.price.toLocaleString("en-IN")}</td>)}</tr><tr><th>Highlights</th>{comparisonTours.map(t=><td key={t.id}><ul>{t.highlights.slice(0,4).map(item=><li key={item}>{item}</li>)}</ul></td>)}</tr><tr><th>Rating in demo catalogue</th>{comparisonTours.map(t=><td key={t.id}>{t.rating.toFixed(1)} / 5 ({t.reviewCount} reviews)</td>)}</tr><tr><th>Next step</th>{comparisonTours.map(t=><td key={t.id}><button type="button" onClick={()=>{onTour(t);setOpen(false);}}>View details</button><button type="button" onClick={()=>{onEnquire(t);setOpen(false);}}>Enquire</button></td>)}</tr></tbody></table></div><small>Catalogue comparison only. Prices, ratings and review counts are sample content and must be reconfirmed before booking.</small></section>}{matches.length?matches.map(t=><article key={t.id} className="disha-match-card"><img src={t.image} alt={t.imageAlt}/><div><strong>{t.title}</strong><small>{t.location} · {t.duration}</small><b>₹{t.price.toLocaleString("en-IN")} / person</b><div className="disha-match-actions"><button onClick={()=>{onTour(t);setOpen(false);}}>View journey <ArrowRight size={14}/></button><button onClick={()=>toggleComparison(t)} aria-pressed={comparisonIds.includes(t.id)}>{comparisonIds.includes(t.id)?"Added to compare":"Compare"}</button><button onClick={()=>{onEnquire(t);setOpen(false);}}>Enquire <PaperPlaneTilt size={13}/></button></div></div></article>):<p className="disha-no-match">Try a flexible budget or request a custom itinerary.</p>}{draftDays.length>0&&<section className="disha-itinerary"><div className="disha-itinerary-heading"><div><strong>Build your day-by-day proposal</strong><p>Editable demo outline · save it on this device and continue later.</p></div><div className="disha-itinerary-heading-actions"><button type="button" onClick={saveTripDraft}>Save trip</button>{savedDraft&&<button type="button" onClick={restoreTripDraft}>Restore saved</button>}{routeStops.length>0&&draftDays.length>0&&<button type="button" onClick={sequenceDraftByRoute}>Sequence by route</button>}{routeStops.length>0&&startDate&&endDate&&<button type="button" onClick={fitRouteToDates}>Fit route to dates</button>}<button type="button" onClick={printProposal} aria-label="Print itinerary proposal">Print</button></div></div>{draftStorageMessage&&<p className="disha-draft-storage-status" role="status">{draftStorageMessage}</p>}{savedDraft&&<small className="disha-draft-saved-at">Saved {new Date(savedDraft.savedAt).toLocaleString()} · <button type="button" onClick={clearTripDraft}>Clear saved draft</button></small>}<label className="disha-proposal-title">Proposal title<input value={draftTitle} onChange={event=>setDraftTitle(event.target.value)}/></label>{draftDays.map((day,index)=><article className="disha-itinerary-day" key={day.id}><span>{String(Number(day.day.match(/\d+/)?.[0]||index+1)).padStart(2,"0")}</span><div className="disha-day-editor">{routeStops.length>0&&<label className="disha-day-stop-label">Destination stop<select aria-label={"Destination for "+day.day} value={day.stopId||""} onChange={event=>updateDraftDay(day.id,"stopId",event.target.value)}><option value="">Unassigned</option>{routeStops.map((stop,index)=><option key={stop.id} value={stop.id}>{index+1}. {stop.name}</option>)}</select></label>}<input aria-label={day.day+" title"} value={day.title} onChange={event=>updateDraftDay(day.id,"title",event.target.value)}/><textarea aria-label={day.day+" details"} value={day.detail} rows={2} onChange={event=>updateDraftDay(day.id,"detail",event.target.value)}/><div className="disha-day-tools"><button type="button" disabled={index===0} onClick={()=>moveDraftDay(index,-1)}>Move up</button><button type="button" disabled={index===draftDays.length-1} onClick={()=>moveDraftDay(index,1)}>Move down</button><button type="button" onClick={()=>removeDraftDay(day.id)}>Remove</button></div></div></article>)}<div className="disha-proposal-actions"><button type="button" onClick={addDraftDay}>+ Add day</button><button type="button" onClick={printProposal}>Print proposal</button><button type="button" onClick={exportProposal}>Export proposal</button></div><section className="disha-feasibility" aria-live="polite"><div className="disha-feasibility-heading"><div><strong>Trip feasibility check</strong><small>Planning guidance based on your editable draft</small></div><span className={tripFeasibility.hasWarnings?"is-warning":"is-clear"}>{tripFeasibility.hasWarnings?"Needs attention":tripFeasibility.findings.length?"Review":"Looks balanced"}</span></div><div className="disha-feasibility-stats"><div><strong>{tripFeasibility.plannedDays||"—"}</strong><small>Route days</small></div><div><strong>{tripFeasibility.activityCount}</strong><small>Activities</small></div><div><strong>{tripFeasibility.findings.filter(item=>item.kind==="warning").length}</strong><small>Warnings</small></div></div>{tripFeasibility.findings.length>0?<ul>{tripFeasibility.findings.map((item,index)=><li key={item.title+"-"+index} className={item.kind}><strong>{item.title}</strong><span>{item.detail}</span></li>)}</ul>:<p className="disha-feasibility-clear">No pacing or destination assignment issues found in this draft. Review actual travel times and opening hours before confirming.</p>}<small className="disha-feasibility-disclaimer">This is a heuristic draft review. It does not verify transport times, attraction hours, traffic, weather or live availability.</small></section><small className="disha-proposal-note">This is a planning draft, not a confirmed itinerary, quotation or reservation.</small><button type="button" className="disha-review-trigger" onClick={()=>setShowReview(value=>!value)}>{showReview?t.dishaHideReview:t.dishaReviewProposal} <ArrowRight size={14}/></button>{showReview&&<section className="disha-proposal-review"><div className="disha-review-top"><div><small>YOUR TRIP AT A GLANCE</small><h3>{draftTitle}</h3></div><span>Draft</span></div><div className="disha-brief-editor"><strong>Edit your trip preferences</strong><div className="disha-brief-fields"><label>{t.dishaDestination}<input value={destination} onChange={event=>setDestination(event.target.value)} placeholder="Where would you like to go?"/></label><label>{t.dishaTravellerType}<select value={travellerGroup} onChange={event=>setTravellerGroup(event.target.value)}>{["Not specified","Couple","Family","Solo","Friends","Group"].map(value=><option key={value}>{value}</option>)}</select></label><label>{t.dishaTravelStyle}<select value={travelStyle} onChange={event=>setTravelStyle(event.target.value)}>{["Any style","Adventure","Culture & heritage","Relaxation","Luxury","Family","Pilgrimage","Nature"].map(value=><option key={value}>{value}</option>)}</select></label><label>{t.dishaAdults}<input type="number" min="1" max="30" value={travellers} onChange={event=>setTravellers(String(Math.max(1,Math.min(30,Number(event.target.value)||1))))}/></label><label>{t.dishaChildren}<input type="number" min="0" max="20" value={children} onChange={event=>setChildren(String(Math.max(0,Math.min(20,Number(event.target.value)||0))))}/></label><label>Duration<select value={tripLength} onChange={event=>setTripLength(event.target.value)}>{["Any duration","1–3 days","4–6 days","7+ days"].map(value=><option key={value}>{value}</option>)}</select></label><label>Interests<select value={interest} onChange={event=>setInterest(event.target.value)}>{["A little of everything","Nature & outdoors","Culture & food","Relaxation","Adventure"].map(value=><option key={value}>{value}</option>)}</select></label><label>Budget per person<select value={budget} onChange={event=>setBudget(event.target.value)}>{["Flexible","Under ₹15,000","₹15,000–₹35,000","₹35,000–₹75,000","₹75,000+"].map(value=><option key={value}>{value}</option>)}</select></label><label>Travel period<input value={travelMonth} onChange={event=>setTravelMonth(event.target.value)} placeholder="e.g. October 2027"/></label><label>Departure date<input type="date" value={startDate} min={new Date().toISOString().slice(0,10)} onChange={event=>{setStartDate(event.target.value);if(endDate&&event.target.value>endDate)setEndDate("");}}/></label><label>Return date<input type="date" value={endDate} min={startDate||new Date().toISOString().slice(0,10)} onChange={event=>setEndDate(event.target.value)} disabled={!startDate}/></label><label>{t.dishaDateFlexibility}<select value={dateFlexibility} onChange={event=>setDateFlexibility(event.target.value)}><option value="fixed">Exact dates only</option><option value="flexible-3">Flexible by 3 days</option><option value="flexible-7">Flexible by 7 days</option><option value="flexible-month">Flexible within the month</option></select></label></div><small>Compare nearby departures when dates are flexible. Destination-specific weather, festivals, entry rules and operating seasons must be checked before booking.</small><section className="disha-season-guide" aria-label="Seasonal travel and packing checklist"><div className="disha-season-guide-heading"><div><strong>Season & packing planner</strong><small>{seasonalTravelGuide.dateLabel} · {seasonalTravelGuide.month}</small></div><span>Pre-trip checklist</span></div><div className="disha-season-guide-grid"><div><strong>Pack for your travel style</strong><ul>{seasonalTravelGuide.styleItems.map(item=><li key={item}>{item}</li>)}</ul></div><div><strong>Verify before departure</strong><ul>{seasonalTravelGuide.essentials.map(item=><li key={item}>{item}</li>)}</ul></div></div><small className="disha-season-guide-note">This is a general preparation checklist, not a destination-specific climate forecast or live seasonal advisory. Confirm weather, local events, access and operating conditions with official sources before booking.</small></section><section className="disha-readiness" aria-label="Personalized trip readiness checklist"><div className="disha-readiness-heading"><div><strong>Your trip readiness</strong><small>Personalised for {travellerGroup.toLowerCase()} · {travelStyle}</small></div><div className="disha-readiness-progress"><strong>{readinessProgress}%</strong><span>{readinessTasks.filter(task=>readinessDone.includes(task.id)).length} of {readinessTasks.length} complete</span></div></div><div className="disha-readiness-track" role="progressbar" aria-valuenow={readinessProgress} aria-valuemin={0} aria-valuemax={100}><span style={{width:readinessProgress+"%"}}/></div><div className="disha-readiness-list">{readinessTasks.map(task=><label key={task.id} className={readinessDone.includes(task.id)?"is-complete":""}><input type="checkbox" checked={readinessDone.includes(task.id)} onChange={()=>toggleReadiness(task.id)}/><span><strong>{task.title}</strong><small>{task.detail}</small></span><em>{task.group}</em></label>)}</div><div className="disha-readiness-footer"><small>Checklist progress is saved only in this browser on this device. It does not confirm that bookings, documents or requirements have been verified.</small><button type="button" onClick={()=>{setReadinessDone([]);try{window.localStorage.removeItem("happy-holidays-asia:disha-readiness:v1");}catch{}}}>Reset checklist</button></div></section></div><div className="disha-review-stats"><div><small>Travellers</small><strong>{travellers} adults · {children} children</strong></div><div><small>Travel dates</small><strong>{startDate&&endDate?startDate+" – "+endDate:"To be decided"}</strong></div><div><small>Date flexibility</small><strong>{dateFlexibility==="fixed"?"Exact dates":dateFlexibility==="flexible-3"?"± 3 days":dateFlexibility==="flexible-7"?"± 7 days":"Within selected month"}</strong></div><div><small>Travel period</small><strong>{travelMonth||"To be decided"}</strong></div><div><small>Budget / person</small><strong>{budget}</strong></div><div><small>Duration preference</small><strong>{tripLength}</strong></div></div><div className="disha-review-route"><strong>Route overview</strong>{routeStops.length?routeStops.map((stop,index)=><div key={stop.id}><span>{index+1}</span><b>{stop.name}</b><small>{stop.days} planned days</small></div>):<p>Destinations to be decided with the travel team.</p>}</div><div className="disha-review-schedule"><strong>Day-by-day schedule</strong>{draftDays.length?draftDays.map((day,index)=><div key={day.id}><span>Day {index+1}</span><section><b>{day.title||"Untitled activity"}</b><small>{routeStops.find(stop=>stop.id===day.stopId)?.name||"Destination not assigned"}</small><p>{day.detail}</p></section></div>):<p>No daily activities added yet.</p>}</div><div className="disha-review-budget disha-budget-breakdown"><div className="disha-budget-heading"><div><strong>Trip budget planner</strong><p>Adjust your per-person planning envelope and compare spending styles.</p></div><span>Illustrative</span></div><div className="disha-budget-controls"><label>Budget per person (₹)<input type="number" min="0" step="1000" value={budgetPerPerson} onChange={event=>setBudgetPerPerson(String(Math.max(0,Number(event.target.value)||0)))}/></label><label>Spending scenario<select value={budgetScenario} onChange={event=>setBudgetScenario(event.target.value)}><option value="economy">Economy · save on stays</option><option value="balanced">Balanced · even comfort</option><option value="comfort">Comfort · premium stays</option></select></label></div><div className="disha-budget-totals"><div><small>Per person</small><strong>₹{budgetEstimate.perPerson.toLocaleString("en-IN")}</strong></div><div><small>Group · {budgetEstimate.groupSize} travellers</small><strong>₹{budgetEstimate.groupTotal.toLocaleString("en-IN")}</strong></div></div><div className="disha-budget-bars">{budgetEstimate.categories.map(item=><div className="disha-budget-row" key={item.label}><div className="disha-budget-row-copy"><strong>{item.label}</strong><b>{item.share}% · ₹{item.perPerson.toLocaleString("en-IN")}/person</b></div><div className="disha-budget-track"><span style={{width:item.share+"%"}}/></div><small>{item.note} · Group: ₹{item.group.toLocaleString("en-IN")}</small></div>)}</div><section className="disha-budget-optimiser"><div className="disha-budget-optimiser-heading"><div><strong>Budget fit & ways to optimise</strong><small>Preference check and practical levers</small></div><span className={"disha-budget-fit "+(budgetOptimisation.alignment==="within"?"fit-within":budgetOptimisation.alignment==="below"?"fit-below":budgetOptimisation.alignment==="above"?"fit-above":"fit-flexible")}>{budgetOptimisation.alignment==="within"?"Within selected range":budgetOptimisation.alignment==="below"?"Below selected range":budgetOptimisation.alignment==="above"?"Above selected range":"Flexible budget"}</span></div><p className="disha-budget-fit-note">{budgetOptimisation.hasReference?"Your entered per-person envelope is compared with the budget range selected in trip preferences ("+budgetOptimisation.band+"). This checks preference alignment only, not whether the trip can be purchased at that price.":"Choose a budget range in trip preferences to compare your entered envelope with it. Actual trip affordability cannot be confirmed without supplier prices."}</p><div className="disha-budget-scenario-options">{budgetOptimisation.scenarioOptions.map(option=><button type="button" key={option.id} className={budgetScenario===option.id?"is-selected":""} onClick={()=>setBudgetScenario(option.id)}><strong>{option.label}</strong><small>{option.description}</small></button>)}</div><div className="disha-budget-ideas">{budgetOptimisation.recommendations.map((idea,index)=><article key={idea.title}><span>{String(index+1).padStart(2,"0")}</span><div><strong>{idea.title}</strong><p>{idea.detail}</p><small>{idea.reason}</small></div></article>)}</div></section><div className="disha-budget-footnote">Planning allocation only, calculated from the amount you enter. It is not a predicted supplier price, quote or booking total. Group totals multiply the same per-person envelope by adults and children; child-specific rates, room sharing, taxes, transport, dates and availability are not modelled. The planner cannot confirm budget sufficiency without actual supplier rates. Confirm all costs with the travel team.</div></div><div className="disha-review-actions"><button type="button" onClick={printProposal}>Print trip proposal</button><button type="button" onClick={exportProposal}>Download proposal</button><button type="button" onClick={()=>{onEnquire(null,currentTripBrief);setOpen(false);}}>Continue to enquiry <PaperPlaneTilt size={15}/></button>{waUrl?<a href={waUrl} target="_blank" rel="noreferrer">Send proposal on WhatsApp <WhatsappLogo size={15}/></a>:<button type="button" onClick={()=>{onEnquire(null,currentTripBrief);setOpen(false);}}>Send proposal to our team <PaperPlaneTilt size={15}/></button>}</div><small className="disha-proposal-note">Review is based on your current browser-session inputs. It is not a booking, price quote or confirmed travel arrangement.</small></section>}</section>}</div>}
        </div>
        <form className="disha-composer" onSubmit={e=>{e.preventDefault();send(question);}}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder={t.dishaMessagePlaceholder} aria-label={t.dishaMessageLabel}/><button type="submit" disabled={!question.trim()} aria-label={t.dishaSend}><PaperPlaneTilt size={18}/></button></form>
        <div className="disha-footer-actions"><button onClick={()=>{onEnquire(null,currentTripBrief);setOpen(false);}}><Airplane size={16}/> {t.dishaCustomEnquiry}</button>{waUrl?<a href={waUrl} target="_blank" rel="noreferrer"><WhatsappLogo size={17}/> {t.dishaTalkToPerson}</a>:<button type="button" onClick={()=>{onEnquire(null,currentTripBrief);setOpen(false);}}><Airplane size={16}/> Contact the travel team</button>}</div>
        <p className="disha-disclaimer">{t.dishaDisclaimer}</p>
      </>}
    </section>}
  </>;
}
