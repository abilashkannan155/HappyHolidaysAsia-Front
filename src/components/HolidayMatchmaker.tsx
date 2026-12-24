import { useMemo, useState } from "react";
import { Compass, ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { destinations, tours, type Tour } from "../data";

type Props={onTour:(tour:Tour)=>void;onNavigate:(view:string)=>void;onRefineWithDisha:(context:Record<string,string>)=>void};
const questions=[
 {title:"Who is coming along?",copy:"The best journeys start with the people travelling.",key:"travellers",options:[["Couple","Two people, one shared escape","♡"],["Family","A trip for all generations","♧"],["Solo","Time and space to explore","↗"],["Friends","A shared adventure with your people","✳"],["Group","A school, college or organised group","⌂"]]},
 {title:"What kind of feeling are you after?",copy:"Choose the pace and mood that sounds most like you.",key:"mood",options:[["Culture & food","Local life, heritage and memorable meals","◈"],["Nature & outdoors","Mountains, coastlines and open air","⌁"],["Rest & recharge","Slow days, comfort and room to breathe","☼"],["Adventure","Active days and a little adrenaline","△"],["A little of everything","A balanced mix of discoveries","✧"]]},
 {title:"What is your comfortable budget?",copy:"A broad guide per person, not a quote or confirmed price.",key:"budget",options:[["Under ₹15,000","A shorter or closer-to-home break","₹"],["₹15,000–₹35,000","A considered regional holiday","₹₹"],["₹35,000–₹75,000","More choice across Asia","₹₹₹"],["₹75,000+","Long-haul or premium experiences","✦"],["Flexible","Show me possibilities first","∞"]]},
 {title:"When would you like to travel?",copy:"This helps shape the conversation; dates are not live availability.",key:"when",options:[["Next 3 months","Soon, with flexible dates","◷"],["Apr – Jun","A spring or early-summer escape","☀"],["Jul – Sep","A mid-year journey","☂"],["Oct – Dec","A year-end change of scene","✧"],["Not decided","I am exploring ideas","?" ]]}
];
export default function HolidayMatchmaker({onTour,onNavigate,onRefineWithDisha}:Props){
 const [step,setStep]=useState(0);
 const [answers,setAnswers]=useState<Record<string,string>>({});
 const [destinationQuery,setDestinationQuery]=useState("");
 const [adults,setAdults]=useState("2");
 const [children,setChildren]=useState("0");
 const [showResults,setShowResults]=useState(false);
 const choose=(value:string)=>setAnswers(current=>({...current,[questions[step].key]:value}));
 const matched=useMemo(()=>{
  const budget=answers.budget??"Flexible";
  const mood=answers.mood??"A little of everything";
  const people=answers.travellers??"Couple";
  const requested=destinationQuery.trim().toLowerCase();
  return tours.map(tour=>{
   let score=0;
   const reasons:string[]=[];
   const tourText=[tour.title,tour.location,tour.country,tour.summary].join(" ").toLowerCase();
   const destinationMatch=!!requested&&(tourText.includes(requested)||destinations.some(destination=>destination.name.toLowerCase().includes(requested)&&tour.country.toLowerCase()===destination.country.toLowerCase()));
   if(requested&&destinationMatch){score+=6;reasons.push("Matches your destination preference");}
   else if(requested)score-=2;
   const budgetMatch=budget==="Flexible"||(budget==="Under ₹15,000"&&tour.price<15000)||(budget==="₹15,000–₹35,000"&&tour.price>=15000&&tour.price<=35000)||(budget==="₹35,000–₹75,000"&&tour.price>35000&&tour.price<=75000)||(budget==="₹75,000+"&&tour.price>75000);
   if(budgetMatch){score+=3;reasons.push(budget==="Flexible"?"Works with a flexible budget":"Falls within your selected indicative price band");}
   const text=[tour.title,tour.location,tour.country,tour.category,tour.summary,...tour.highlights].join(" ").toLowerCase();
   const moodMatch=(mood==="Culture & food"&&/culture|heritage|temple|food|local|japan|history/.test(text))||(mood==="Nature & outdoors"&&/nature|mountain|forest|backwater|outdoor|valley|lake|island/.test(text))||(mood==="Rest & recharge"&&/slow|relax|beach|island|spa|lake|wellness/.test(text))||(mood==="Adventure"&&/bike|himalaya|trek|adventure|ride|outdoor/.test(text))||mood==="A little of everything";
   if(moodMatch){score+=mood==="A little of everything"?2:3;reasons.push(mood==="A little of everything"?"Offers a broad mix of experiences":"Has themes related to "+mood.toLowerCase());}
   const peopleMatch=(people==="Group"&&["College IV","School tours","Strangers trips"].includes(tour.category))||(people==="Family"&&tour.category==="Holiday packages")||(people==="Solo"&&tour.category==="FIT")||(people==="Friends"&&["Bike tours","Strangers trips","FIT"].includes(tour.category))||people==="Couple";
   if(peopleMatch){score+=people==="Couple"?1:3;reasons.push(people==="Couple"?"A flexible option to explore as a couple":people==="Family"?"Listed as a holiday package":people==="Solo"?"Listed under independent travel":"Category aligns with your group travel choice");}
   return {tour,score,reasons};
  }).sort((a,b)=>b.score-a.score).slice(0,3);
 },[answers,destinationQuery]);
 const restart=()=>{setStep(0);setAnswers({});setDestinationQuery("");setAdults("2");setChildren("0");setShowResults(false);};
 return <main className="inner-page page-wrap matchmaker-page">
  <section className="matchmaker-hero"><span className="eyebrow">A BETTER WAY TO BEGIN</span><h1>Let’s find the journey that feels like yours.</h1><p>Answer four quick questions. We’ll suggest a few sample journeys to explore, then you can refine the idea with a travel specialist.</p></section>
  <div className="matchmaker-layout"><section className="matchmaker-main" aria-live="polite">
   {!showResults?<><section className="matchmaker-trip-basics" aria-label="Trip basics"><div><span className="matchmaker-step-kicker">OPTIONAL TRIP DETAILS</span><h3>Have a place or group size in mind?</h3><p>Add these now, or leave them open and explore.</p></div><label>Destination<input list="matchmaker-destinations" value={destinationQuery} onChange={event=>setDestinationQuery(event.target.value)} placeholder="Any destination / e.g. Japan"/><datalist id="matchmaker-destinations">{destinations.map(item=><option key={item.name} value={item.name}/>)}</datalist></label><div className="matchmaker-party-fields"><label>Adults<input type="number" min="1" max="30" value={adults} onChange={event=>setAdults(String(Math.max(1,Math.min(30,Number(event.target.value)||1))))}/></label><label>Children<input type="number" min="0" max="20" value={children} onChange={event=>setChildren(String(Math.max(0,Math.min(20,Number(event.target.value)||0))))}/></label></div></section><div className="matchmaker-progress" aria-label={`Step ${step+1} of 4`}>{questions.map((q,i)=><span key={q.key} className={i<=step?"active":""}/>)}</div><span className="matchmaker-step-kicker">STEP 0{step+1} / 04</span><h2>{questions[step].title}</h2><p className="matchmaker-intro">{questions[step].copy}</p><div className="matchmaker-options">{questions[step].options.map(([label,desc,icon])=><button type="button" key={label} className={`matchmaker-option ${answers[questions[step].key]===label?"selected":""}`} aria-pressed={answers[questions[step].key]===label} onClick={()=>choose(label)}><span className="matchmaker-option-icon">{icon}</span><span><strong>{label}</strong><small>{desc}</small></span></button>)}</div><div className="matchmaker-footer">{step>0?<button className="matchmaker-back" onClick={()=>setStep(value=>value-1)}><ArrowLeft/> Back</button>:<span/>}<button className="matchmaker-next" disabled={!answers[questions[step].key]} onClick={()=>step===questions.length-1?setShowResults(true):setStep(value=>value+1)}>{step===questions.length-1?"Find my journeys":"Continue"} <ArrowRight/></button></div></>
   :<><span className="matchmaker-step-kicker">YOUR MATCHES · PREVIEW</span><h2>A few journeys to start dreaming about.</h2><p className="matchmaker-intro">Matched from the sample catalogue using your preferences. {destinationQuery&&`Destination preference: ${destinationQuery}. `}Planning party: {adults} adults · {children} children. Prices are indicative and availability must be confirmed.</p><div className="matchmaker-results">{matched.map(({tour,reasons})=><article className="matchmaker-result" key={tour.id}><img src={tour.image} alt={tour.imageAlt}/><div><small>{tour.country} · {tour.duration}</small><h3>{tour.title}</h3><p>{tour.summary}</p><b>From ₹{tour.price.toLocaleString("en-IN")} / person</b><section className="matchmaker-why"><strong>Why this may suit you</strong><ul>{(reasons.length?reasons:["A useful starting point from our current sample catalogue"]).map(reason=><li key={reason}>{reason}</li>)}</ul></section><button onClick={()=>onTour(tour)}>Explore this journey ↗</button></div></article>)}</div><div className="matchmaker-result-actions"><button className="btn btn-dark" onClick={()=>onNavigate("custom")}>Shape a custom trip <ArrowRight/></button><button className="matchmaker-reset" onClick={()=>onRefineWithDisha({...answers,destination:destinationQuery,adults,children})}>Refine with Disha</button><button className="matchmaker-reset" onClick={restart}>Start again</button></div></>}
  </section><aside className="matchmaker-aside"><span className="eyebrow">YOUR TRIP, YOUR WAY</span><h3>A little guidance. Plenty of possibility.</h3><p>Your answers help us shortlist ideas. Nothing is booked or reserved by completing this guide.</p><ul><li>Explore a style that suits your group</li><li>Compare sample journeys and indicative prices</li><li>Continue with a specialist when ready</li></ul></aside></div>
 </main>;
}
