export type DishaIntent = {
  destinations: string[];
  setDestination?: string;
  addStop?: string;
  removeStop?: string;
  updateStopDays?: { name: string; days: number };
  moveStop?: { name: string; before: string };
  travellerGroup?: string;
  adults?: string;
  children?: string;
  tripLength?: string;
  budget?: string;
  budgetPerPerson?: string;
  travelStyle?: string;
  interest?: string;
  startDate?: string;
  endDate?: string;
  dateFlexibility?: string;
  dateQuestion: boolean;
  budgetQuestion: boolean;
  historyRequest: boolean;
  safetyQuestion: boolean;
  buildPlan: boolean;
  helpRequest: boolean;
  resetRequest: boolean;
  offersRequest: boolean;
  contactRequest: boolean;
  compareRequest: boolean;
};

function parseDateToken(token: string): string | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(token)) {
    const [year, month, day] = token.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? token : null;
  }
  const match = token.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (!match) return null;
  const day = Number(match[1]), month = Number(match[2]), year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return year + "-" + String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0");
}

export function parseDishaMessage(message: string, destinationNames: string[]): DishaIntent {
  const lower = message.toLowerCase();
  const intent: DishaIntent = {
    destinations: destinationNames.filter(name => lower.includes(name.toLowerCase())),
    dateQuestion: false,
    budgetQuestion: false,
    historyRequest: /history of travel|story of travel|travel history/.test(lower),
    safetyQuestion: /visa|weather|safe|safety|flight|hotel|booking|payment|cancel|cancellation/.test(lower),
    buildPlan: /itinerary|day by day|plan the trip|build.*plan|show me (?:some )?(?:journeys|trips|packages)/.test(lower),
    helpRequest: /\b(?:help|what can you do|how does this work|what can i ask)\b/.test(lower),
    resetRequest: /\b(?:start over|start again|reset (?:my )?(?:trip|plan)|clear (?:my )?(?:trip|plan))\b/.test(lower),
    offersRequest: /\b(?:offers|discounts|deals|promotions)\b/.test(lower),
    contactRequest: /\b(?:contact (?:a person|your team|someone)|talk to (?:a person|someone|your team)|speak to (?:a person|someone|your team)|human help|travel specialist)\b/.test(lower),
    compareRequest: /\b(?:compare|comparison|shortlist)\b/.test(lower),
  };

  const setDestination = message.match(/(?:change|set)\s+(?:my\s+)?destination\s+to\s+(.+?)(?:[.!?]|$)/i);
  if (setDestination) intent.setDestination = setDestination[1].trim();

  const addStop = message.match(/\badd(?:\s+(?:a\s+)?stop)?\s+(?:in\s+|at\s+|to\s+)?([a-z][a-z\s-]{1,48}?)(?:\s+to\s+(?:my\s+)?route)?[.!?]?$/i);
  if (addStop) intent.addStop = addStop[1].trim();

  const removeStop = message.match(/\b(?:remove|delete|drop)\s+(?:the\s+)?(?:stop\s+)?([a-z][a-z\s-]{1,48}?)(?:\s+from\s+(?:my\s+)?route)?[.!?]?$/i);
  if (removeStop) intent.removeStop = removeStop[1].trim();

  const stopDays = message.match(/\b(?:set|change|make)\s+(.+?)\s+(?:to|for)\s+(\d{1,2})\s+days?\b/i);
  if (stopDays) intent.updateStopDays = { name: stopDays[1].trim(), days: Math.max(1, Math.min(30, Number(stopDays[2]))) };

  const moveStop = message.match(/\bmove\s+(.+?)\s+before\s+(.+?)(?:[.!?]|$)/i);
  if (moveStop) intent.moveStop = { name: moveStop[1].trim(), before: moveStop[2].trim() };

  const adults = lower.match(/(\d+)\s*(?:adult|adults|people|persons|travellers|travelers)/);
  if (adults) intent.adults = String(Math.max(1, Math.min(30, Number(adults[1]))));
  const children = lower.match(/(\d+)\s*(?:child|children|kids)/);
  if (children) intent.children = String(Math.max(0, Math.min(20, Number(children[1]))));

  if (/\bfamily\b|\bkids\b|\bchildren\b/.test(lower)) intent.travellerGroup = "Family";
  else if (/\bsolo\b/.test(lower)) intent.travellerGroup = "Solo";
  else if (/\bcouple\b|\bromantic\b/.test(lower)) intent.travellerGroup = "Couple";
  else if (/\bfriends\b/.test(lower)) intent.travellerGroup = "Friends";
  else if (/\bgroup\b|\binstitution\b/.test(lower)) intent.travellerGroup = "Group";

  const days = lower.match(/\b(\d{1,2})\s*(day|days|night|nights)\b/);
  if (days) {
    const count = Math.max(1, Math.min(60, Number(days[1]) + (days[2].startsWith("night") ? 1 : 0)));
    intent.tripLength = count <= 3 ? "1–3 days" : count <= 6 ? "4–6 days" : "7+ days";
  }

  const budgetRange = ["Under ₹15,000", "₹15,000–₹35,000", "₹35,000–₹75,000", "₹75,000+"].find(option => lower.includes(option.toLowerCase()));
  if (budgetRange) intent.budget = budgetRange;
  const amount = message.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*(k)?|([\d,]+(?:\.\d+)?)\s*(k|inr|rupees|per person)/i);
  if (amount) {
    const raw = (amount[1] || amount[3] || "").replace(/,/g, "");
    const multiplier = (amount[2] || amount[4] || "").toLowerCase() === "k" ? 1000 : 1;
    const value = Math.round(Number(raw) * multiplier);
    if (Number.isFinite(value) && value > 0 && value <= 10000000) {
      intent.budgetPerPerson = String(value);
      intent.budget = value < 15000 ? "Under ₹15,000" : value < 35000 ? "₹15,000–₹35,000" : value < 75000 ? "₹35,000–₹75,000" : "₹75,000+";
    }
  }
  if (/budget|price|cost|cheap|afford/i.test(lower) && !intent.budget && !intent.budgetPerPerson) intent.budgetQuestion = true;

  if (/bike|motorcycle|ride/.test(lower)) intent.travelStyle = "Bike tours";
  else if (/pilgrim|temple|spiritual/.test(lower)) intent.travelStyle = "Pilgrimage";
  else if (/adventure|trek|hiking/.test(lower)) intent.travelStyle = "Adventure";
  else if (/culture|heritage|food|local life/.test(lower)) intent.travelStyle = "Culture & heritage";
  else if (/nature|wildlife|forest|mountain/.test(lower)) intent.travelStyle = "Nature";
  else if (/luxury|premium/.test(lower)) intent.travelStyle = "Luxury";
  else if (/relax|wellness|spa/.test(lower)) intent.travelStyle = "Relaxation";

  if (/culture|heritage|food|local life/.test(lower)) intent.interest = "Culture & food";
  else if (/nature|wildlife|forest|mountain|outdoor/.test(lower)) intent.interest = "Nature & outdoors";
  else if (/relax|wellness|spa|beach/.test(lower)) intent.interest = "Relaxation";
  else if (/adventure|trek|hiking|bike/.test(lower)) intent.interest = "Adventure";

  const dateTokens = [...message.matchAll(/\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{4})\b/g)].map(match => parseDateToken(match[0]));
  const validDates = dateTokens.filter((date): date is string => Boolean(date));
  if (validDates.length >= 2) {
    const [start, end] = validDates;
    if (start <= end) { intent.startDate = start; intent.endDate = end; }
    else intent.dateQuestion = true;
  } else if (validDates.length === 1) {
    intent.startDate = validDates[0];
    intent.dateQuestion = true;
  } else if (/date|depart|return|travel on|from .* to /.test(lower)) {
    intent.dateQuestion = true;
  }

  if (/\bexact dates?\b/.test(lower)) intent.dateFlexibility = "fixed";
  else if (/\b(?:7|seven)\s*(?:day|days)|±\s*7|within a week/.test(lower)) intent.dateFlexibility = "flexible-7";
  else if (/\b(?:3|three)\s*(?:day|days)|±\s*3|within three days/.test(lower)) intent.dateFlexibility = "flexible-3";
  else if (/flexible within (?:the )?month|whole month/.test(lower)) intent.dateFlexibility = "flexible-month";

  return intent;
}
