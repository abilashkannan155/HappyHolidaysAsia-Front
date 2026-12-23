import { useMemo, useState } from "react";
import { categories, destinations, tours } from "../data";

type RecordItem = { id:string; name:string; status:string; detail:string; updated:string };
const initial = {
  packages: tours.map(t => ({id:t.id,name:t.title,status:"Published",detail:t.location,updated:"Demo content"})),
  destinations: destinations.map((d,i)=>({id:String(i+1),name:d.name,status:"Published",detail:d.country,updated:"Demo content"})),
  categories: categories.map((c,i)=>({id:String(i+1),name:c.name,status:"Published",detail:c.description,updated:"Demo content"})),
  offers: [{id:"OFR-01",name:"Early bird escape",status:"Scheduled",detail:"Kerala · 15% offer · Demo dates",updated:"Demo content"}],
  enquiries: [{id:"ENQ-1042",name:"Aarav Menon",status:"New",detail:"Kerala family holiday · 4 travellers",updated:"Today"},{id:"ENQ-1041",name:"Maya Thomas",status:"In progress",detail:"College IV · 62 students",updated:"Yesterday"}],
  partners: [{id:"PRT-008",name:"Community partner",status:"Review",detail:"Referral application · Demo record",updated:"Today"}],
  media: [{id:"MED-01",name:"Homepage hero",status:"Active",detail:"Hero image · API integration pending",updated:"Demo content"}],
  bookings: [{id:"BKG-2001",name:"Kerala family escape",status:"Pending",detail:"4 travellers · quotation required",updated:"Demo record"}],
  quotations: [{id:"QUO-104",name:"College IV proposal",status:"Draft",detail:"62 students · transport and visits",updated:"Demo record"}],
  departures: [{id:"DEP-027",name:"Kerala winter departure",status:"Scheduled",detail:"18 Jan 2027 · 12 seats indicative",updated:"Demo record"}],
  suppliers: [{id:"SUP-011",name:"Mountain View Resort",status:"Active",detail:"Accommodation supplier · demo profile",updated:"Demo record"}],
  finance: [{id:"FIN-001",name:"Sample booking deposit",status:"Pending",detail:"₹25,000 · reconciliation not connected",updated:"Demo record"}],
  reports: [{id:"RPT-001",name:"Monthly sales overview",status:"Draft",detail:"Revenue and conversion report preview",updated:"Demo record"}],
  translations: [{id:"LOC-EN",name:"English content",status:"Review",detail:"Default locale · translation workflow pending",updated:"Demo record"}],
  audit: [{id:"AUD-001",name:"Content workspace created",status:"Recorded",detail:"Preview event · not an immutable audit log",updated:"Demo record"}],
};
type Section = keyof typeof initial | "overview" | "homepage" | "navigation" | "settings" | "roles";
const nav: {id:Section;label:string;group:string}[] = [
 {id:"overview",label:"Overview",group:"WORKSPACE"},{id:"packages",label:"Packages",group:"CONTENT"},{id:"destinations",label:"Destinations",group:"CONTENT"},{id:"categories",label:"Categories",group:"CONTENT"},{id:"media",label:"Media library",group:"CONTENT"},{id:"homepage",label:"Homepage builder",group:"CONTENT"},{id:"navigation",label:"Navigation & sidebar",group:"CONTENT"},{id:"offers",label:"Offers & countdowns",group:"COMMERCE"},{id:"enquiries",label:"Enquiry inbox",group:"COMMERCE"},{id:"partners",label:"Referral partners",group:"COMMERCE"},{id:"roles",label:"Team & permissions",group:"ADMINISTRATION"},{id:"settings",label:"Website settings",group:"ADMINISTRATION"},
 {id:"bookings",label:"Bookings",group:"SALES & BOOKINGS"},{id:"quotations",label:"Quotations",group:"SALES & BOOKINGS"},{id:"departures",label:"Departures & groups",group:"OPERATIONS"},{id:"suppliers",label:"Suppliers & hotels",group:"OPERATIONS"},{id:"finance",label:"Finance & payouts",group:"FINANCE"},{id:"reports",label:"Reports & analytics",group:"FINANCE"},{id:"translations",label:"Translations",group:"LOCALIZATION"},{id:"audit",label:"Audit activity",group:"ADMINISTRATION"}
];
const titleCase=(s:string)=>s.replace(/([A-Z])/g," $1").replace(/^./,c=>c.toUpperCase());
export default function AdminPage({onExit}:{onExit:()=>void}){
 const [section,setSection]=useState<Section>("overview");
 const [records,setRecords]=useState(initial);
 const [query,setQuery]=useState("");
 const [filter,setFilter]=useState("All");
 const [editing,setEditing]=useState<RecordItem|null>(null);
 const [editorOpen,setEditorOpen]=useState(false);
 const [draft,setDraft]=useState({name:"",detail:"",status:"Draft"});
 const [notice,setNotice]=useState("Demo workspace · changes stay in this browser session");
 const [mobileNav,setMobileNav]=useState(false);
 const items = (section in records ? records[section as keyof typeof records] : []) as RecordItem[];
 const filtered=useMemo(()=>items.filter(x=>(x.name+" "+x.detail).toLowerCase().includes(query.toLowerCase())&&(filter==="All"||x.status===filter)),[items,query,filter]);
 const save=()=>{
   if(!draft.name.trim())return;
   if(section in records){
    const key=section as keyof typeof records;
    const list=records[key] as RecordItem[];
    const next=editing?list.map(x=>x.id===editing.id?{...x,...draft,updated:"Just now"}:x):[...list,{id:key.slice(0,3).toUpperCase()+"-"+String(Date.now()).slice(-4),...draft,updated:"Just now"}];
    setRecords({...records,[key]:next} as typeof records);
   }
   setEditing(null);setEditorOpen(false);setDraft({name:"",detail:"",status:"Draft"});setNotice("Saved in this browser preview. Connect the CMS API for shared publishing.");
 };
 const startEdit=(item?:RecordItem)=>{setEditing(item??null);setEditorOpen(true);setDraft(item?{name:item.name,detail:item.detail,status:item.status}:{name:"",detail:"",status:"Draft"});};
 const counts=Object.values(records).reduce((a,b)=>a+b.length,0);
 return <div className="admin-shell">
  <aside className={`admin-sidebar ${mobileNav?"is-open":""}`}>
   <div className="admin-brand"><span className="admin-brand-mark">H</span><span><b>Happy Holidays</b><small>CONTENT STUDIO</small></span></div>
   <div className="admin-workspace"><span className="admin-avatar">HH</span><span><b>Happy Holidays Asia</b><small>Demo workspace</small></span><span>⌄</span></div>
   {["WORKSPACE","CONTENT","COMMERCE","SALES & BOOKINGS","OPERATIONS","FINANCE","LOCALIZATION","ADMINISTRATION"].map(group=><div className="admin-nav-group" key={group}><small>{group}</small>{nav.filter(n=>n.group===group).map(n=><button key={n.id} className={section===n.id?"active":""} onClick={()=>{setSection(n.id);setMobileNav(false);setEditing(null)}}><span>{({overview:"◫",packages:"▣",destinations:"⌖",categories:"▦",media:"▧",homepage:"⌂",navigation:"☷",offers:"✧",enquiries:"✉",partners:"♧",roles:"♙",settings:"⚙",bookings:"▤",quotations:"▧",departures:"✈",suppliers:"⌂",finance:"₹",reports:"▥",translations:"文",audit:"◷"} as Record<string,string>)[n.id]}</span>{n.label}{n.id==="enquiries"&&<i>2</i>}</button>)}</div>)}
   <div className="admin-sidebar-bottom"><span className="admin-avatar">AM</span><span><b>Administrator</b><small>Preview access</small></span><button aria-label="Account menu">···</button></div>
  </aside>
  <main className="admin-main">
   <header className="admin-topbar"><button className="admin-menu" onClick={()=>setMobileNav(!mobileNav)} aria-label="Toggle navigation">☰</button><div className="admin-breadcrumb">Workspace <span>/</span> <b>{nav.find(n=>n.id===section)?.label??titleCase(section)}</b></div><div className="admin-top-actions"><span className="admin-live-dot"/> Preview mode <button onClick={onExit}>View website ↗</button></div></header>
   <div className="admin-content">
    <div className="admin-notice"><span>●</span>{notice}<button onClick={()=>setNotice("Demo workspace · changes stay in this browser session")}>Dismiss</button></div>
    {section==="overview"?<>
     <div className="admin-page-heading"><div><small>BUSINESS WORKSPACE · DEMO DATA</small><h1>Good morning, team.</h1><p>Here’s what’s happening across your travel business.</p></div><button className="admin-primary" onClick={()=>{setSection("packages");startEdit()}}>＋ Create package</button></div>
     <div className="admin-stat-grid">{[{label:"Active packages",value:records.packages.length,sub:"Across all categories"},{label:"Destinations",value:records.destinations.length,sub:"Published destinations"},{label:"New enquiries",value:records.enquiries.filter(x=>x.status==="New").length,sub:"Awaiting first response"},{label:"Partner applications",value:records.partners.length,sub:"Requiring review"}].map(s=><article className="admin-stat" key={s.label}><span>{s.label}</span><strong>{s.value}</strong><small>{s.sub}</small></article>)}</div>
     <div className="admin-dashboard-grid"><section className="admin-panel"><div className="admin-panel-head"><div><h2>Recent enquiries</h2><p>Keep every traveller moving forward.</p></div><button onClick={()=>setSection("enquiries")}>View inbox →</button></div>{records.enquiries.map(e=><div className="admin-list-row" key={e.id}><span className="admin-row-avatar">{e.name.split(" ").map(x=>x[0]).join("").slice(0,2)}</span><span><b>{e.name}</b><small>{e.detail}</small></span><em className={e.status==="New"?"status-new":"status-progress"}>{e.status}</em></div>)}</section>
     <section className="admin-panel"><div className="admin-panel-head"><div><h2>Quick actions</h2><p>Manage the essentials.</p></div></div>{[{label:"Add a travel package",to:"packages"},{label:"Update destinations",to:"destinations"},{label:"Manage offers",to:"offers"},{label:"Edit homepage content",to:"homepage"},{label:"Review partner applications",to:"partners"}].map(a=><button className="admin-quick-link" key={a.to} onClick={()=>setSection(a.to as Section)}>{a.label}<span>↗</span></button>)}</section></div>
     <section className="admin-panel admin-health"><div><h2>Content health</h2><p>{counts} content and workflow records in this preview workspace.</p></div><div className="admin-health-track"><span style={{width:"72%"}}/></div><b>72%</b><small>Illustrative score · complete image, SEO and translation metadata in CMS API.</small></section>
    </>:["homepage","navigation","settings","roles"].includes(section)?<ConfigPanel section={section} onNotice={setNotice}/>:<>
     <div className="admin-page-heading"><div><small>MANAGE YOUR BUSINESS</small><h1>{nav.find(n=>n.id===section)?.label}</h1><p>Organise, review and update your {section} workspace.</p></div><button className="admin-primary" onClick={()=>startEdit()}>＋ Add {section==="media"?"asset":section==="enquiries"?"enquiry":section==="partners"?"partner":section==="offers"?"offer":section==="packages"?"package":section==="categories"?"category":"destination"}</button></div>
     <div className="admin-toolbar"><label className="admin-search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={`Search ${section}...`} aria-label={`Search ${section}`}/></label><select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Filter status"><option>All</option>{[...new Set(items.map(x=>x.status))].map(s=><option key={s}>{s}</option>)}</select><span>{filtered.length} records</span></div>
     <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Details</th><th>Status</th><th>Last updated</th><th/></tr></thead><tbody>{filtered.map(item=><tr key={item.id}><td><b>{item.name}</b><small>{item.id}</small></td><td>{item.detail}</td><td><em className={item.status==="Published"||item.status==="Active"?"status-published":item.status==="New"?"status-new":"status-progress"}>{item.status}</em></td><td>{item.updated}</td><td><button className="admin-edit" onClick={()=>startEdit(item)}>Edit</button></td></tr>)}{filtered.length===0&&<tr><td colSpan={5}><div className="admin-empty"><b>No matching records</b><span>Try another search or create a new item.</span><button onClick={()=>{setQuery("");setFilter("All")}}>Clear filters</button></div></td></tr>}</tbody></table></div>
     {editorOpen?<div className="admin-editor"><div className="admin-editor-head"><div><small>CONTENT EDITOR</small><h2>{editing?"Edit record":"Create record"}</h2></div><button onClick={()=>{setEditing(null);setEditorOpen(false);setDraft({name:"",detail:"",status:"Draft"})}}>✕</button></div><label>Title / name<input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} placeholder="Enter a clear name"/></label><label>Summary / details<textarea value={draft.detail} onChange={e=>setDraft({...draft,detail:e.target.value})} placeholder="Add useful context for your team"/></label><label>Status<select value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value})}><option>Draft</option><option>Published</option><option>Scheduled</option><option>New</option><option>In progress</option><option>Review</option><option>Active</option></select></label><div className="admin-editor-actions"><button onClick={()=>{setEditing(null);setEditorOpen(false);setDraft({name:"",detail:"",status:"Draft"})}}>Cancel</button><button className="admin-primary" onClick={save} disabled={!draft.name.trim()}>Save changes</button></div></div>:null}
    </>}
    <footer className="admin-footer">Happy Holidays Asia · Content Studio <span>Demo data only · API integration required for live operations</span></footer>
   </div>
  </main>
 </div>;
}
function ConfigPanel({section,onNotice}:{section:Section;onNotice:(s:string)=>void}){
 const [values,setValues]=useState<Record<string,string>>({});
 const fields=section==="homepage"?["Hero headline","Hero description","Primary call to action","Featured section title","Trust statement"]:section==="navigation"?["Main navigation items","Footer links","Sidebar groups","Locale visibility","Mobile navigation order"]:section==="roles"?["Administrator permissions","Content editor permissions","Sales team permissions","Partner manager permissions","Audit log retention"]:["Business display name","Support email","WhatsApp business number","Default currency","Default language","SEO default title","Social profile URLs"];
 return <><div className="admin-page-heading"><div><small>CONFIGURATION</small><h1>{nav.find(n=>n.id===section)?.label}</h1><p>Shape how Happy Holidays Asia is presented and managed.</p></div><button className="admin-primary" onClick={()=>onNotice("Configuration saved in preview only. Connect settings API for shared updates.")}>Save configuration</button></div><div className="admin-config-layout"><section className="admin-panel admin-config-form"><div className="admin-panel-head"><div><h2>{section==="homepage"?"Homepage content":section==="navigation"?"Navigation structure":section==="roles"?"Access control matrix":"Business identity & preferences"}</h2><p>Changes are local preview values until the settings API is connected.</p></div></div>{fields.map((f,i)=><label key={f}>{f}{section==="roles"?<select value={values[f]??(i===0?"Full access":"Limited access")} onChange={e=>setValues({...values,[f]:e.target.value})}><option>Full access</option><option>Limited access</option><option>Read only</option><option>No access</option></select>:<input value={values[f]??""} onChange={e=>setValues({...values,[f]:e.target.value})} placeholder={section==="settings"&&i===2?"+91 business number":`Enter ${f.toLowerCase()}`}/>}</label>)}<button className="admin-primary" onClick={()=>onNotice("Saved locally for preview. Live configuration requires CMS settings API.")}>Save changes</button></section><aside className="admin-panel admin-config-aside"><span className="admin-aside-icon">✦</span><h3>Keep your experience consistent</h3><p>Use clear, concise content and keep translated versions aligned. Published content should be reviewed on desktop and mobile before release.</p><ul><li>Preview every locale</li><li>Check mobile navigation</li><li>Review accessibility labels</li><li>Confirm SEO metadata</li></ul></aside></div></>;
}
