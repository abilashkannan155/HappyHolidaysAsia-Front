import { useEffect,useState } from "react";
import { ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,MapPin,FilmSlate } from "@phosphor-icons/react";
import { getTravelTimeline,type TravelEra } from "../services/travelStoryService";

export default function TravelStoryHomeSection({onNavigate}:{onNavigate:(view:string)=>void}){
 const [items,setItems]=useState<TravelEra[]>([]);
 const [active,setActive]=useState("");
 const [filmUrl,setFilmUrl]=useState(()=>{try{return JSON.parse(window.localStorage.getItem("happy-holidays-asia:admin-homepage:v1")||"{}").travelStoryVideoUrl||"";}catch{return "";}});
 
 useEffect(()=>{
  const controller=new AbortController();
  getTravelTimeline(controller.signal).then(result=>{if(!controller.signal.aborted){setItems(result.items);setActive(result.items[0]?.id||"");setFilmUrl(()=>{try{return JSON.parse(window.localStorage.getItem("happy-holidays-asia:admin-homepage:v1")||"{}").travelStoryVideoUrl||result.filmUrl;}catch{return result.filmUrl;}});}});
  return()=>controller.abort();
 },[]);
 const selected=items.find(item=>item.id===active)||items[0];
 const selectedIndex=selected?items.findIndex(item=>item.id===selected.id):0;
 const choose=(direction:number)=>{if(!items.length)return;setActive(items[(selectedIndex+direction+items.length)%items.length].id)};
 if(!selected)return <section className="home-travel-story page-wrap" id="story-of-travel"><p>Travel is a human story, still unfolding.</p></section>;
 return <section className="home-travel-story" id="story-of-travel">
  <div className="page-wrap home-travel-story-inner">
   <div className="home-travel-story-heading"><div><span className="eyebrow">A STORY THAT BEGAN BEFORE HOLIDAYS</span><h2>Before there were holidays,<br/><em>there were journeys.</em></h2><p>Travel did not begin with bookings or boarding passes. It began with people moving—for belonging, belief, trade, discovery and wonder. This is the story that every modern journey carries forward.</p></div><div className="home-travel-story-mark"><BookOpen size={25}/><span>THE HUMAN STORY OF TRAVEL</span><strong>01—12</strong></div></div>
   <div className="home-travel-film" aria-label="Cinematic story of human travel">
    <div className="home-travel-film-screen">
     {filmUrl?<video controls playsInline preload="metadata" poster={items[0]?.image} aria-label="Cinematic film: the story of human travel"><source src={filmUrl} type="video/mp4"/>Your browser does not support HTML video.</video>:<div className="home-travel-film-placeholder" style={{backgroundImage:"linear-gradient(90deg,#17131bd9,#17131b55),url("+selected.image+")"}}><span className="home-travel-film-kicker"><FilmSlate size={15}/> THE HAPPY HOLIDAYS ASIA ORIGINAL</span><strong>A journey through<br/><em>the story of us.</em></strong><p>The cinematic film will appear here when its MP4 is connected. Explore the twelve chapters below in the meantime.</p><span className="home-travel-film-runtime">CINEMATIC FILM · 60–90 SEC</span></div>}
    </div>
    <div className="home-travel-film-caption"><span>FROM THE FIRST HUMAN MIGRATIONS TO THE JOURNEYS WE MAKE TODAY</span><span>{filmUrl?"WATCH THE FILM":"THE STORY CONTINUES BELOW"}</span></div>
   </div>
   <div className="home-travel-story-feature">
    <div className="home-travel-story-image"><img src={selected.image} alt={selected.imageAlt} loading="lazy"/><span>{selected.period}</span><div className="home-travel-story-image-controls"><button type="button" onClick={()=>choose(-1)} aria-label="Previous chapter"><ArrowLeft/></button><button type="button" onClick={()=>choose(1)} aria-label="Next chapter"><ArrowRight/></button></div></div>
    <article className="home-travel-story-copy"><span className="home-travel-story-chapter">CHAPTER {String(selectedIndex+1).padStart(2,"0")} / {String(items.length).padStart(2,"0")}</span><h3>{selected.title}</h3><p className="home-travel-story-lead">{selected.summary}</p><p>{selected.story}</p><div className="home-travel-story-route"><MapPin size={16}/><span>{selected.route}</span></div><div className="home-travel-story-actions"><button type="button" onClick={()=>onNavigate(selected.destinationView)}>Explore {selected.destination} <ArrowUpRight/></button><a href={selected.sourceUrl} target="_blank" rel="noreferrer">Historical reference <ArrowUpRight/></a></div><small>Our story is built from historical references. Each chapter reflects selected milestones, not a single origin of travel.</small></article>
   </div>
   <div className="home-travel-story-rail" aria-label="Travel story chapters">{items.map((item,index)=><button type="button" key={item.id} className={item.id===selected.id?"active":""} aria-pressed={item.id===selected.id} onClick={()=>setActive(item.id)}><span>{String(index+1).padStart(2,"0")}</span><strong>{item.period}</strong><small>{item.title}</small></button>)}</div>
   <div className="home-travel-story-footer"><span>FROM THE FIRST HUMAN MIGRATIONS TO THE JOURNEYS WE MAKE TODAY.</span><button type="button" onClick={()=>onNavigate("destinations")}>Now, make your own story <ArrowUpRight/></button></div>
  </div>
 </section>;
}
