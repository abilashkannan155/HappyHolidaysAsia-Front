import { categories, destinations, tours } from "../data";

export type AdminRow={id:string;name:string;status:string;detail:string;updated:string;owner?:string;next?:string;amount?:number};

export const initialAdminData:Record<string,AdminRow[]>={
packages:tours.map(t=>({id:t.id,name:t.title,status:"Published",detail:t.location,updated:"Demo content"})),
destinations:destinations.map((d,i)=>({id:"DST-"+i,name:d.name,status:"Published",detail:d.country,updated:"Demo content"})),
categories:categories.map((c,i)=>({id:"CAT-"+i,name:c.name,status:"Published",detail:c.description,updated:"Demo content"})),
offers:[{id:"OFR-01",name:"Early bird escape",status:"Scheduled",detail:"Kerala · 15% offer",updated:"Demo record"}],
enquiries:[{id:"ENQ-1042",name:"Aarav Menon",status:"New",detail:"Kerala family holiday · 4 travellers",updated:"Today",owner:"Unassigned",next:"Call traveller"},{id:"ENQ-1041",name:"Maya Thomas",status:"In progress",detail:"College IV · 62 students",updated:"Yesterday",owner:"Sales team",next:"Prepare proposal"}],
partners:[{id:"PRT-008",name:"Community partner",status:"Review",detail:"Referral application",updated:"Today"}],
bookings:[{id:"BKG-2001",name:"Kerala family escape",status:"Pending",detail:"4 travellers · 18 Jan 2027",updated:"Today",amount:99996}],
quotations:[{id:"QUO-104",name:"College IV proposal",status:"Draft",detail:"62 students · transport and visits",updated:"Today",amount:850000}],
departures:[{id:"DEP-027",name:"Kerala winter departure",status:"Scheduled",detail:"18 Jan 2027 · 12 seats",updated:"Today"}],
suppliers:[{id:"SUP-011",name:"Mountain View Resort",status:"Active",detail:"Accommodation supplier · Munnar",updated:"Today"}],
finance:[{id:"FIN-001",name:"Sample booking deposit",status:"Pending",detail:"Awaiting reconciliation",updated:"Today",amount:25000}],
reports:[{id:"RPT-001",name:"Monthly sales overview",status:"Ready",detail:"December 2026 · demo figures",updated:"Today"}],
audit:[{id:"AUD-001",name:"Content workspace created",status:"Recorded",detail:"Preview event",updated:"Today"}]
};

export const adminStatusOptions=["Draft","Published","Scheduled","Active","New","In progress","Review","Pending","Confirmed","Cancelled","Completed","Paid","Recorded","Needs review","Approved","Rejected"];
export const formatAdminMoney=(n:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
export const contentStorageKey="happy-holidays-asia:admin-content:v1";
export const contentTabs=["packages","destinations","categories","offers","enquiries","partners","bookings","quotations","departures","suppliers","finance","reports","audit"] as const;

export function readAdminContentPreview():Record<string,AdminRow[]>{
 const result={...initialAdminData};
 try{
  const raw=window.localStorage.getItem(contentStorageKey);
  if(!raw)return result;
  const saved=JSON.parse(raw) as Record<string,unknown>;
  for(const key of contentTabs){
   const rows=saved[key];
   if(Array.isArray(rows)&&rows.every(row=>typeof row==="object"&&row!==null&&typeof (row as AdminRow).id==="string"&&typeof (row as AdminRow).name==="string"&&typeof (row as AdminRow).status==="string"&&typeof (row as AdminRow).detail==="string"&&typeof (row as AdminRow).updated==="string"))result[key]=rows as AdminRow[];
  }
 }catch{/* Ignore malformed preview storage and use bundled demo content. */}
 return result;
}

export function readAdminPreviewValue<T>(key:string,fallback:T):T{
 try{const raw=window.localStorage.getItem(key);return raw?JSON.parse(raw) as T:fallback;}catch{return fallback;}
}
