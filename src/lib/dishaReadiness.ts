export type ReadinessTask = {
  id: string;
  title: string;
  detail: string;
  group: string;
};

type ReadinessContext = {
  travellerGroup: string;
  travelStyle: string;
};

const baseTasks: ReadinessTask[] = [
  {
    id: "documents",
    title: "Check travel documents and entry rules",
    detail: "Verify passport validity, visas, permits and entry conditions for every destination and traveller.",
    group: "Before booking",
  },
  {
    id: "reservations",
    title: "Reconfirm stays and transport",
    detail: "Check names, dates, pickup points, baggage rules, cancellation terms and contact details with each provider.",
    group: "Before departure",
  },
  {
    id: "insurance",
    title: "Review travel insurance",
    detail: "Confirm medical, cancellation and activity coverage, including exclusions and emergency assistance.",
    group: "Before departure",
  },
  {
    id: "money",
    title: "Prepare payments and emergency funds",
    detail: "Carry a suitable mix of payment methods, check fees and keep a secure backup for essential expenses.",
    group: "Before departure",
  },
  {
    id: "connectivity",
    title: "Set up connectivity and offline access",
    detail: "Arrange roaming or an eSIM, download offline maps, and keep important confirmations available offline.",
    group: "Before departure",
  },
  {
    id: "health",
    title: "Prepare health essentials",
    detail: "Pack regular medication in original packaging, check destination health advice and keep prescriptions accessible.",
    group: "Before departure",
  },
  {
    id: "weather",
    title: "Recheck weather and local operating updates",
    detail: "Check official forecasts, local advisories, closures and opening days shortly before each travel leg.",
    group: "Close to travel",
  },
];

export function getReadinessTasks({ travellerGroup, travelStyle }: ReadinessContext): ReadinessTask[] {
  const tasks = [...baseTasks];

  if (travellerGroup === "Family") {
    tasks.push({
      id: "family",
      title: "Confirm family-specific arrangements",
      detail: "Check child travel documents, room occupancy, meal needs, child policies and any required child seats.",
      group: "Family",
    });
  }

  if (travellerGroup === "Solo") {
    tasks.push({
      id: "solo",
      title: "Share your route and emergency contacts",
      detail: "Leave a trusted contact your itinerary, accommodation details and a simple check-in plan.",
      group: "Solo travel",
    });
  }

  if (travelStyle === "Bike tours") {
    tasks.push({
      id: "riding",
      title: "Verify riding documents and protective gear",
      detail: "Confirm licence and permit requirements, operator safety standards, helmet fit and insurance for riding.",
      group: "Activity-specific",
    });
  }

  if (travelStyle === "Adventure") {
    tasks.push({
      id: "adventure",
      title: "Confirm activity requirements",
      detail: "Check operator credentials, required equipment, fitness or age limits and weather cancellation policies.",
      group: "Activity-specific",
    });
  }

  if (travelStyle === "Pilgrimage") {
    tasks.push({
      id: "pilgrimage",
      title: "Check site-specific visitor rules",
      detail: "Confirm dress codes, footwear rules, registration, queue systems and special event restrictions.",
      group: "Activity-specific",
    });
  }

  return tasks;
}

export function getReadinessProgress(tasks: ReadinessTask[], completedIds: string[]): number {
  return tasks.length
    ? Math.round(tasks.filter((task) => completedIds.includes(task.id)).length / tasks.length * 100)
    : 0;
}
