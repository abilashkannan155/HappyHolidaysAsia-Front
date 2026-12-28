export type AdminSectionId = "overview"|"packages"|"destinations"|"categories"|"stories"|"media"|"homepage"|"navigation"|"offers"|"enquiries"|"partners"|"bookings"|"quotations"|"departures"|"suppliers"|"supplier-pricing"|"finance"|"reports"|"audit"|"roles"|"settings";
export type AdminNavItem={id:AdminSectionId;label:string;enabled?:boolean;sortOrder?:number};
export type AdminNavGroup={id:string;label:string;sortOrder?:number;items:AdminNavItem[]};
export type AdminNavigationResult={groups:AdminNavGroup[];source:"api"|"demo"};
export const DEFAULT_ADMIN_NAVIGATION:AdminNavGroup[]=[
{id:"workspace",label:"WORKSPACE",sortOrder:1,items:[{id:"overview",label:"Overview",sortOrder:1}]},
{id:"content",label:"CONTENT",sortOrder:2,items:[{id:"packages",label:"Packages & itineraries",sortOrder:1},{id:"destinations",label:"Destinations",sortOrder:2},{id:"categories",label:"Categories",sortOrder:3},{id:"stories",label:"Traveller stories",sortOrder:4},{id:"media",label:"Media library",sortOrder:5},{id:"homepage",label:"Homepage builder",sortOrder:6},{id:"navigation",label:"Menus & sidebar",sortOrder:7}]},
{id:"sales",label:"SALES",sortOrder:3,items:[{id:"offers",label:"Offers & campaigns",sortOrder:1},{id:"enquiries",label:"CRM & enquiries",sortOrder:2},{id:"bookings",label:"Bookings",sortOrder:3},{id:"quotations",label:"Quotations",sortOrder:4},{id:"partners",label:"Referral partners",sortOrder:5}]},
{id:"operations",label:"OPERATIONS",sortOrder:4,items:[{id:"departures",label:"Departures & manifests",sortOrder:1},{id:"suppliers",label:"Suppliers & hotels",sortOrder:2},{id:"supplier-pricing",label:"Supplier pricing",sortOrder:3}]},
{id:"finance-insights",label:"FINANCE & INSIGHTS",sortOrder:5,items:[{id:"finance",label:"Finance & payouts",sortOrder:1},{id:"reports",label:"Reports & exports",sortOrder:2}]},
{id:"administration",label:"ADMINISTRATION",sortOrder:6,items:[{id:"roles",label:"Team & permissions",sortOrder:1},{id:"settings",label:"Website settings",sortOrder:2},{id:"audit",label:"Audit activity",sortOrder:3}]}
];
const knownIds=new Set<AdminSectionId>(DEFAULT_ADMIN_NAVIGATION.flatMap(group=>group.items.map(item=>item.id)));
const apiBase=(import.meta.env.VITE_PUBLIC_API_BASE_URL||"").replace(/\/$/,"");
const navigationUrl=`${apiBase}/api/admin/navigation`;
function isRecord(value:unknown):value is Record<string,unknown>{return typeof value==="object"&&value!==null&&!Array.isArray(value)}
function parseNavigation(payload:unknown):AdminNavGroup[]|null{
 const root=isRecord(payload)&&isRecord(payload.data)?payload.data:payload;
 const rawGroups=Array.isArray(root)?root:isRecord(root)&&Array.isArray(root.groups)?root.groups:null;
 if(!rawGroups)return null;
 const groups=rawGroups.flatMap((rawGroup,groupIndex):AdminNavGroup[]=>{
  if(!isRecord(rawGroup)||typeof rawGroup.id!=="string"||typeof rawGroup.label!=="string"||!Array.isArray(rawGroup.items))return[];
  const items=rawGroup.items.flatMap((rawItem,itemIndex):AdminNavItem[]=>{
   if(!isRecord(rawItem)||typeof rawItem.id!=="string"||!knownIds.has(rawItem.id as AdminSectionId)||typeof rawItem.label!=="string"||rawItem.enabled===false)return[];
   return[{id:rawItem.id as AdminSectionId,label:rawItem.label.trim().slice(0,80),enabled:true,sortOrder:typeof rawItem.sortOrder==="number"?rawItem.sortOrder:itemIndex}];
  }).sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0));
  return items.length?[{id:rawGroup.id.slice(0,60),label:rawGroup.label.trim().slice(0,60),sortOrder:typeof rawGroup.sortOrder==="number"?rawGroup.sortOrder:groupIndex,items}]:[];
 }).sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0));
 return groups.length?groups:null;
}
/** GET /api/admin/navigation returns role-filtered menu groups; server authorization remains mandatory. */
export async function getAdminNavigation(signal?:AbortSignal):Promise<AdminNavigationResult>{
 try{
  const response=await fetch(navigationUrl,{method:"GET",credentials:"include",headers:{Accept:"application/json"},signal});
  if(!response.ok)return{groups:DEFAULT_ADMIN_NAVIGATION,source:"demo"};
  const groups=parseNavigation(await response.json());
  return groups?{groups,source:"api"}:{groups:DEFAULT_ADMIN_NAVIGATION,source:"demo"};
 }catch(error){
  if(error instanceof DOMException&&error.name==="AbortError")throw error;
  return{groups:DEFAULT_ADMIN_NAVIGATION,source:"demo"};
 }
}
