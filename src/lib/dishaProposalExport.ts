import type { TripBrief } from "../types/tripBrief";

type BudgetEstimate = {
  perPerson: number;
  groupSize: number;
  groupTotal: number;
  scenario: string;
  categories: { label: string; share: number; perPerson: number; group: number }[];
};

export type DishaProposalExport = { html: string; fileName: string };

function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, character => entities[character] || character);
}

export function buildDishaProposalExport(
  draftTitle: string,
  tripBrief: TripBrief,
  budgetEstimate: BudgetEstimate,
): DishaProposalExport {
  const routeRows = tripBrief.route.map((stop, index) => `<li><span>${index + 1}</span><div><strong>${escapeHtml(stop.destination)}</strong><small>${stop.days} planned days</small></div></li>`).join("");
  const budgetRows = budgetEstimate.categories.map(item => `<div class="budget-row"><strong>${escapeHtml(item.label)}</strong><b>${item.share}% · ₹${item.perPerson.toLocaleString("en-IN")}/person · ₹${item.group.toLocaleString("en-IN")} group</b><div class="track"><i style="width:${item.share}%"></i></div></div>`).join("");
  const dayRows = tripBrief.itinerary.map(day => `<article class="day"><div class="day-no">DAY ${day.day}</div><div><h3>${escapeHtml(day.title)}</h3><small>${escapeHtml(day.destination)}</small><p>${escapeHtml(day.detail)}</p></div></article>`).join("");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(draftTitle)}</title><style>
      *{box-sizing:border-box}body{margin:0;background:#f4f7f3;color:#23372c;font:15px/1.65 "Segoe UI",Arial,sans-serif}.page{max-width:900px;margin:36px auto;padding:0 22px}.hero{padding:42px;border-radius:22px;background:#173f33;color:#fff}.brand{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#c6d8c9}.hero h1{margin:18px 0 8px;font:500 clamp(32px,6vw,52px)/1.05 Georgia,serif}.hero p{margin:0;color:#d9e5db}.tag{display:inline-block;margin-top:20px;padding:6px 11px;border:1px solid #a9c2ae;border-radius:99px;color:#e6f0e7;font-size:11px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:18px 0}.stat,.section{padding:20px;border:1px solid #e1e9e1;border-radius:16px;background:#fff}.stat small,.muted{display:block;color:#77867b;font-size:11px}.stat strong{display:block;margin-top:5px;font-size:14px}.section{margin:16px 0}.section h2{margin:0 0 16px;font:500 25px Georgia,serif}.route{display:grid;gap:10px;padding:0;list-style:none}.route li{display:flex;gap:12px;align-items:center}.route li>span{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#e9f1e9;color:#315b43;font-weight:700;font-size:11px}.route li div{display:grid}.route small,.day small{color:#77867b;font-size:11px}.day{display:grid;grid-template-columns:76px 1fr;gap:15px;padding:15px 0;border-top:1px solid #edf1ed}.day-no{color:#a56b52;font-size:10px;font-weight:800;letter-spacing:.08em}.day h3{margin:0 0 3px;font-size:15px}.day p{margin:8px 0 0;color:#637269;font-size:13px}.budget{display:grid;gap:12px}.budget-row{display:grid;grid-template-columns:1fr auto;gap:6px;font-size:12px}.track{grid-column:1/-1;height:7px;border-radius:9px;background:#e7eee7;overflow:hidden}.track i{display:block;height:100%;background:#4d7959}.note{padding:14px;border-radius:10px;background:#f4f7f3;color:#6f7e73;font-size:11px}.footer{padding:18px 4px;color:#819087;font-size:10px;text-align:center}@media(max-width:620px){.page{margin:14px auto}.hero{padding:27px 22px}.grid{grid-template-columns:1fr 1fr}.day{grid-template-columns:55px 1fr}}@media print{body{background:#fff}.page{margin:0 auto}.hero,.section,.stat{break-inside:avoid;box-shadow:none}.section{page-break-inside:avoid}}
      </style></head><body><main class="page"><header class="hero"><div class="brand">Happy Holidays Asia · Disha travel proposal</div><h1>${escapeHtml(draftTitle)}</h1><p>A thoughtful first draft, shaped around your travel preferences.</p><span class="tag">Planning draft · Not a confirmed booking</span></header>
      <section class="grid"><div class="stat"><small>Destination</small><strong>${escapeHtml(tripBrief.destination || "To be decided")}</strong></div><div class="stat"><small>Travellers</small><strong>${tripBrief.adults} adults · ${tripBrief.children} children</strong></div><div class="stat"><small>Travel period</small><strong>${escapeHtml(tripBrief.travelPeriod)}</strong></div><div class="stat"><small>Travel dates</small><strong>${escapeHtml(tripBrief.travelStartDate && tripBrief.travelEndDate ? tripBrief.travelStartDate + " – " + tripBrief.travelEndDate : "To be decided")}</strong></div><div class="stat"><small>Date flexibility</small><strong>${escapeHtml(tripBrief.dateFlexibility || "flexible-3")}</strong></div><div class="stat"><small>Traveller type</small><strong>${escapeHtml(tripBrief.travellerType)}</strong></div><div class="stat"><small>Travel style</small><strong>${escapeHtml(tripBrief.travelStyle)}</strong></div><div class="stat"><small>Duration preference</small><strong>${escapeHtml(tripBrief.duration)}</strong></div><div class="stat"><small>Interests</small><strong>${escapeHtml(tripBrief.interests)}</strong></div><div class="stat"><small>Budget per person</small><strong>${escapeHtml(tripBrief.budget)}</strong></div></section>
      <section class="section"><h2>Your route</h2>${routeRows ? `<ol class="route">${routeRows}</ol>` : '<p class="muted">Destinations to be decided with the travel team.</p>'}</section>
      <section class="section"><h2>Day-by-day outline</h2>${dayRows || '<p class="muted">Daily activities have not been added yet.</p>'}</section>
      <section class="section"><h2>Indicative budget allocation</h2><div class="budget">${budgetRows}</div><p class="note">${budgetEstimate.scenario} scenario · ₹${budgetEstimate.perPerson.toLocaleString("en-IN")} per person · ₹${budgetEstimate.groupTotal.toLocaleString("en-IN")} for ${budgetEstimate.groupSize} travellers. This allocation is an illustrative planning envelope, not a live estimate or supplier quotation. Actual costs depend on travel dates, destination, rooming, transport, inclusions, taxes and availability. Final pricing must be confirmed by the Happy Holidays Asia team.</p></section>
      <p class="footer">Prepared as a browser-session demo proposal. No reservation, availability or payment is confirmed.</p></main></body></html>`;
  const fileName = (draftTitle || "travel-proposal").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "travel-proposal";
  return { html, fileName };
}
