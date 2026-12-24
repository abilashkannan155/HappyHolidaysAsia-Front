import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, MapPin } from "@phosphor-icons/react";
import { getTravelTimeline, type TravelEra } from "../services/travelStoryService";

export default function TravelHistoryPage({onNavigate}:{onNavigate:(view:string)=>void}) {
  const [items,setItems]=useState<TravelEra[]>([]);
  const [active,setActive]=useState("");
  const [lens,setLens]=useState("All chapters");
  const lenses=[{label:"All chapters",ids:[]},{label:"Human movement",ids:["early-migration","ancient-world"]},{label:"Faith & exchange",ids:["pilgrimage","silk-roads","maritime"]},{label:"Transport revolutions",ids:["grand-tour","cook-1841","rail-steam","aviation"]},{label:"Modern travel",ids:["mass-tourism","digital-travel","experience-travel"]}];
  const [source,setSource]=useState<"api"|"demo">("demo");
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    const controller=new AbortController();
    getTravelTimeline(controller.signal).then(result=>{if(!controller.signal.aborted){setItems(result.items);setSource(result.source);setActive(current=>current||result.items[0]?.id||"");}})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[]);
  const visibleItems=useMemo(()=>{const chosen=lenses.find(x=>x.label===lens);return !chosen||chosen.ids.length===0?items:items.filter(item=>chosen.ids.includes(item.id));},[items,lens]);
  useEffect(()=>{if(!visibleItems.some(item=>item.id===active))setActive(visibleItems[0]?.id||"");},[visibleItems,active]);
  const selected=visibleItems.find(item=>item.id===active)??visibleItems[0];
  return <main className="travel-history-page">
    <section className="history-hero">
      <div className="history-hero-image"/>
      <div className="page-wrap history-hero-content"><button className="history-back" onClick={()=>onNavigate("home")}><ArrowLeft/> Back to discovery</button><span className="history-kicker">A HUMAN STORY, STILL UNFOLDING</span><h1>The Story<br/><em>of Travel.</em></h1><p>Long before holidays were booked, people moved across landscapes in search of home, knowledge, faith, trade and wonder. Follow the journeys that changed how we see the world.</p><a href="#history-timeline">Explore the timeline <ArrowUpRight/></a></div>
      <div className="history-hero-foot page-wrap"><span>FROM HUMAN MIGRATION TO MEANINGFUL TRAVEL</span><span>12 CHAPTERS · A SHARED HISTORY</span></div>
    </section>
    <section className="history-intro page-wrap"><div><span className="eyebrow">WHY WE TRAVEL</span><h2>Every journey carries<br/>more than a destination.</h2></div><p>Travel has never had a single beginning or a single purpose. It has been shaped by migration, exchange, belief, curiosity, power, technology and the people who welcome travellers. This timeline brings together selected milestones from that much larger story.</p></section>
    <section className="history-timeline page-wrap" id="history-timeline">
      <div className="history-section-head"><div><span className="eyebrow">FOLLOW THE JOURNEY</span><h2>A world in motion.</h2><p>Explore the timeline by the forces that shaped how people move.</p></div><span className="history-source-state">{source==="demo"?"Curated editorial preview":"Published history collection"}</span></div>
      <div className="history-lenses" role="group" aria-label="Filter historical chapters">{lenses.map(item=><button key={item.label} type="button" className={lens===item.label?"active":""} aria-pressed={lens===item.label} onClick={()=>setLens(item.label)}>{item.label}</button>)}</div>
      {loading?<div className="history-loading">Gathering the stories…</div>:items.length===0?<div className="history-loading">The timeline is being prepared.</div>:<div className="history-layout">
        <nav className="history-rail" aria-label="Travel history timeline">{visibleItems.map((item,index)=><button key={item.id} className={active===item.id?"active":""} onClick={()=>setActive(item.id)} aria-current={active===item.id?"step":undefined}><span>{String(index+1).padStart(2,"0")}</span><i/><strong>{item.period}</strong><small>{item.title}</small></button>)}</nav>
        {selected&&<article className="history-story" key={selected.id}><div className="history-story-image"><img src={selected.image} alt={selected.imageAlt}/><span>{selected.period}</span></div><div className="history-story-copy"><span className="eyebrow">CHAPTER {String(items.findIndex(x=>x.id===selected.id)+1).padStart(2,"0")}</span><h3>{selected.title}</h3><p className="history-lead">{selected.summary}</p><p>{selected.story}</p><div className="history-route"><span><MapPin/> ROUTE & CONNECTIONS</span><strong>{selected.route}</strong></div><div className="history-story-actions"><button onClick={()=>onNavigate(selected.destinationView)}>Discover {selected.destination} <ArrowUpRight/></button><a href={selected.sourceUrl} target="_blank" rel="noreferrer">Read the historical source <ArrowUpRight/></a></div><small className="history-citation">Reference: {selected.sourceTitle}</small></div></article>}
      </div>}
    </section>
    <section className="history-present page-wrap"><div><span className="eyebrow">FROM HISTORY TO YOUR NEXT JOURNEY</span><h2>Travel history is still being written.</h2><p>Trade, faith, transport, migration and cultural exchange continue to shape the places we visit. Explore today's journeys through the same curiosity.</p></div><div className="history-present-links"><button onClick={()=>onNavigate("categories")}>Discover cultural experiences <ArrowUpRight/></button><button onClick={()=>onNavigate("destinations")}>Explore destinations <ArrowUpRight/></button><button onClick={()=>onNavigate("category:Sustainable & community")}>Travel more thoughtfully <ArrowUpRight/></button></div></section>
    <section className="history-route-band"><div className="page-wrap"><div><span className="eyebrow">ROUTES CONNECT PEOPLE</span><h2>Trade routes became<br/>cultural meeting places.</h2><p>Explore the Silk Roads as a changing network of land and sea connections—not one fixed path on a map.</p><a href="https://en.unesco.org/silkroad/" target="_blank" rel="noreferrer">Explore UNESCO's Silk Roads programme <ArrowUpRight/></a></div><div className="history-route-art" role="img" aria-label="Illustrative network of connected historic travel routes"><span className="route-node node-one">East Asia</span><span className="route-node node-two">Central Asia</span><span className="route-node node-three">West Asia</span><span className="route-node node-four">Mediterranean</span><svg viewBox="0 0 600 300" aria-hidden="true"><path d="M45 210 C130 45 190 260 285 130 S430 60 555 165" /><path d="M45 210 C170 285 210 80 285 130 S430 250 555 165" /></svg></div></div></section>
    <section className="history-continue page-wrap"><div><BookOpen/><span className="eyebrow">THE STORY CONTINUES</span><h2>Now make your own connection.</h2><p>Discover the places, cultures and experiences that carry these stories into the present.</p></div><button className="btn btn-dark" onClick={()=>onNavigate("destinations")}>Explore destinations <ArrowUpRight/></button></section>
  </main>;
}
