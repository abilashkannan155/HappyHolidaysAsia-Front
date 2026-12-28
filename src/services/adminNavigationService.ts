export type AdminSectionId = "overview"|"packages"|"destinations"|"categories"|"stories"|"media"|"homepage"|"navigation"|"offers"|"enquiries"|"partners"|"bookings"|"quotations"|"departures"|"suppliers"|"finance"|"reports"|"audit"|"roles"|"settings"|"supplier-pricing";
export type AdminNavItem={id:AdminSectionId;label:string;enabled?:boolean;sortOrder?:number};
export type AdminNavGroup={id:string;label:string;sortOrder?:number;items:AdminNavItem[]};
export type AdminNavigationResult={groups:AdminNavGroup[];source:"demo"};
export const DEFAULT_ADMIN_NAVIGATION:AdminNavGroup[]=[
{id:"workspace",label:"WORKSPACE",sortOrder:1,items:[{id:"overview",label:"Overview",sortOrder:1}]},
{id:"content",label:"CONTENT",sortOrder:2,items:[{id:"packages",label:"Packages & itineraries",sortOrder:1},{id:"destinations",label:"Destinations",sortOrder:2},{id:"categories",label:"Categories",sortOrder:3},{id:"media",label:"Media library",sortOrder:4},{id:"homepage",label:"Homepage builder",sortOrder:5},{id:"navigation",label:"Menus & sidebar",sortOrder:6}]},
{id:"sales",label:"SALES",sortOrder:3,items:[{id:"offers",label:"Offers & campaigns",sortOrder:1},{id:"enquiries",label:"CRM & enquiries",sortOrder:2},{id:"bookings",label:"Bookings",sortOrder:3},{id:"quotations",label:"Quotations",sortOrder:4},{id:"partners",label:"Referral partners",sortOrder:5}]},
{id:"operations",label:"OPERATIONS",sortOrder:4,items:[{id:"departures",label:"Departures & manifests",sortOrder:1},{id:"suppliers",label:"Suppliers & hotels",sortOrder:2},{id:"supplier-pricing",label:"Supplier pricing",sortOrder:3}]},
{id:"finance-insights",label:"FINANCE & INSIGHTS",sortOrder:5,items:[{id:"finance",label:"Finance & payouts",sortOrder:1},{id:"reports",label:"Reports & exports",sortOrder:2}]},
{id:"administration",label:"ADMINISTRATION",sortOrder:6,items:[{id:"roles",label:"Team & permissions",sortOrder:1},{id:"settings",label:"Website settings",sortOrder:2},{id:"audit",label:"Audit activity",sortOrder:3}]}
];
/** Frontend-only navigation for the demo workspace. No network or backend request is made. */
export async function getAdminNavigation(_signal?:AbortSignal):Promise<AdminNavigationResult>{
 return {groups:DEFAULT_ADMIN_NAVIGATION,source:"demo"};
}
