export type SeasonalTravelGuideOptions = {
  startDate: string;
  endDate: string;
  travelMonth: string;
  travelStyle: string;
  travellerGroup: string;
};

export type SeasonalTravelGuide = {
  dateLabel: string;
  essentials: string[];
  styleItems: string[];
  month: string;
};

export function getSeasonalTravelGuide({
  startDate,
  endDate,
  travelMonth,
  travelStyle,
  travellerGroup,
}: SeasonalTravelGuideOptions): SeasonalTravelGuide {
  const dateLabel = startDate && endDate
    ? new Date(startDate + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
      + " – "
      + new Date(endDate + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : travelMonth || "Dates not selected";

  const essentials = [
    "Check the destination’s official weather outlook close to departure; pack for the forecast, not the month alone.",
    "Confirm seasonal access, local holidays, attraction opening days and transport schedules with official providers.",
    "Keep travel insurance, identification, prescriptions and emergency contacts accessible; check entry requirements for every traveller.",
  ];

  const styleItems = travelStyle === "Bike tours"
    ? [
      "Certified helmet and riding protection suited to the route.",
      "Rain layer, gloves, eye protection and a compact repair/first-aid kit.",
    ]
    : travelStyle === "Adventure"
      ? [
        "Activity-appropriate footwear and layered clothing.",
        "Sun protection, refillable water bottle and any operator-required safety equipment.",
      ]
      : travelStyle === "Pilgrimage"
        ? [
          "Modest, site-appropriate clothing and comfortable walking footwear.",
          "Check temple/shrine dress rules, footwear storage, queue arrangements and festival calendars.",
        ]
        : travellerGroup === "Family"
          ? [
            "Spare clothing, child-appropriate sun/rain protection and familiar essentials.",
            "Check family room arrangements, child policies, meal options and the nearest medical facilities.",
          ]
          : [
            "Comfortable walking footwear and versatile layers.",
            "A compact day bag, sun protection and a light rain layer where relevant.",
          ];

  return {
    dateLabel,
    essentials,
    styleItems,
    month: travelMonth || "Set a travel period to personalise this checklist",
  };
}
