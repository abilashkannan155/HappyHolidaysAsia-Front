export type TourCategory =
  | "Holiday packages" | "Custom trips" | "FIT" | "College IV"
  | "School tours" | "Pilgrimage" | "Strangers trips" | "Bike tours";

export type Tour = {
  id: string;
  slug: string;
  title: string;
  location: string;
  country: string;
  category: TourCategory;
  duration: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  imageAlt: string;
  gallery?: { url: string; altText: string }[];
  tag?: string;
  departure?: string;
  offerEndsAt?: string;
  summary: string;
  highlights: string[];
  itinerary: { day: string; title: string; detail: string }[];
  includes: string[];
  /** Optional property details supplied only when verified for this tour. */
  accommodation?: { name: string; location: string; category: string; roomType: string; image: string; imageAlt: string; description: string }[];
  /** Optional transport legs; add only when the route and estimates are confirmed. */
  transport?: { from: string; to: string; mode: "flight" | "road" | "rail" | "boat" | "motorcycle" | "walk"; distance?: string; duration?: string; note?: string }[];
  /** Temporary client-side enquiry prefill; not part of published tour data. */
  preferredTravelDate?: string;
  preferredTravellers?: string;
};

export type MediaAsset = {
  id: string;
  url: string;
  altText: string;
  role: "hero" | "category" | "destination" | "tour";
  /** Optional short, muted destination preview hosted on the media CDN. */
  videoUrl?: string;
  /** Optional optimized poster; url remains the required fallback image. */
  posterUrl?: string;
};

// Replace this demo adapter with the CMS homepage/media API.
// The UI consumes media records, never hardcodes homepage image values in components.
export const demoMedia: MediaAsset[] = [
  { id: "hero-01", url: "https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=2200&q=88", altText: "Travellers overlooking a dramatic mountain valley", role: "hero" },
  { id: "cat-holiday", url: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=900&q=82", altText: "Colourful Italian coastal village", role: "category" },
  { id: "cat-fit", url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=82", altText: "Independent traveller looking across a mountain landscape", role: "category" },
  { id: "cat-college", url: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=82", altText: "University students travelling together", role: "category" },
  { id: "cat-school", url: "https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=900&q=82", altText: "Students enjoying an outdoor educational trip", role: "category" },
  { id: "cat-pilgrim", url: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=82", altText: "Historic temple architecture in India", role: "category" },
  { id: "cat-strangers", url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=82", altText: "Friends sharing a group travel experience", role: "category" },
  { id: "cat-bike", url: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=82", altText: "Motorcycle ready for an open road adventure", role: "category" },
  { id: "cat-custom", url: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=900&q=82", altText: "A quiet lake and mountains for a tailor-made escape", role: "category" },
  { id: "home-culture", url: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1000&q=82", altText: "A cultural destination and traditional architecture", role: "category" },
  { id: "home-partner", url: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=85", altText: "Travel journal and world map for travel inspiration", role: "category" },
];

export const categories: { name: TourCategory; description: string; mediaId: string }[] = [
  { name: "Holiday packages", description: "Beautifully planned escapes, ready when you are.", mediaId: "cat-holiday" },
  { name: "FIT", description: "Your pace, your people, your own way to explore.", mediaId: "cat-fit" },
  { name: "College IV", description: "Learning journeys that become lifelong stories.", mediaId: "cat-college" },
  { name: "School tours", description: "Safe, enriching days beyond the classroom.", mediaId: "cat-school" },
  { name: "Pilgrimage", description: "Meaningful journeys with every detail considered.", mediaId: "cat-pilgrim" },
  { name: "Strangers trips", description: "Meet new people. Come home with new friends.", mediaId: "cat-strangers" },
  { name: "Bike tours", description: "Open roads, shared miles and unforgettable views.", mediaId: "cat-bike" },
  { name: "Custom trips", description: "Tell us what you imagine. We will shape the journey.", mediaId: "cat-custom" },
];

const dateFromNow = (days: number) => new Date(Date.now() + days * 86400000).toISOString();

export const tours: Tour[] = [
  {
    id: "tour-001", slug: "kerala-backwater-and-hills", title: "Kerala, slowly and beautifully",
    location: "Munnar · Alleppey · Kumarakom", country: "India", category: "Holiday packages",
    duration: "6 days · 5 nights", price: 24999, oldPrice: 29999, rating: 4.9, reviewCount: 126,
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Lush green Kerala backwaters and palm trees", tag: "Guest favourite", departure: "18 Jan 2027", offerEndsAt: dateFromNow(9),
    summary: "Wake to tea gardens, drift through quiet backwaters and discover Kerala at a pace that feels like your own.",
    highlights: ["Munnar tea garden experience", "Private backwater houseboat", "Handpicked boutique stays"],
    itinerary: [
      {day:"Day 1",title:"A gentle arrival in Kochi",detail:"Meet your coordinator and settle into the rhythm of Kerala."},
      {day:"Day 2",title:"Into the hills of Munnar",detail:"Scenic drive, tea museum and an unhurried sunset viewpoint."},
      {day:"Day 3",title:"Tea trails and mountain air",detail:"Explore plantations and local flavours with a guide."},
      {day:"Day 4",title:"The backwater way",detail:"Travel to Alleppey for a private houseboat experience."},
      {day:"Day 5",title:"Slow mornings in Kumarakom",detail:"Enjoy village life, lakeside views and an open afternoon."},
      {day:"Day 6",title:"Until next time",detail:"Breakfast and transfer to Kochi for departure."}
    ],
    includes:["5 nights accommodation","Daily breakfast","Private air-conditioned transfers","Houseboat experience","Local experience host"]
  },
  {
    id:"tour-002",slug:"bali-island-reset",title:"Bali, beyond the postcards",location:"Ubud · Uluwatu",country:"Indonesia",
    category:"FIT",duration:"7 days · 6 nights",price:48900,rating:4.8,reviewCount:84,
    image:"https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=85",
    imageAlt:"Bali tropical temple surrounded by greenery",tag:"Made for two",
    summary:"A flexible island escape with boutique stays, private transfers and room to follow your curiosity.",
    highlights:["Choose-your-own day experiences","Boutique stay options","Private airport transfers"],
    itinerary:[{day:"Day 1",title:"Welcome to Bali",detail:"Private pickup and a relaxed evening."},{day:"Day 2",title:"Ubud at your pace",detail:"Choose temples, markets, rice terraces or a spa day."},{day:"Day 3",title:"A day in the green",detail:"Local experiences tailored to your interests."},{day:"Day 4",title:"Down to the coast",detail:"Scenic transfer to Uluwatu."},{day:"Day 5",title:"Ocean time",detail:"Beach clubs, hidden coves or a quiet afternoon."},{day:"Day 6",title:"Your free day",detail:"Keep it open or add an experience."},{day:"Day 7",title:"Departure",detail:"Private transfer to the airport."}],
    includes:["6 nights stay","Breakfast","Private airport transfers","Personal trip concierge"]
  },
  {
    id:"tour-003",slug:"himalayan-open-road",title:"The Himalayan open-road ride",location:"Manali · Jispa · Sissu",country:"India",
    category:"Bike tours",duration:"5 days · 4 nights",price:18900,rating:4.9,reviewCount:62,
    image:"https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=85",
    imageAlt:"Adventure motorcycle parked beside a mountain road",tag:"Small group",departure:"02 Feb 2027",
    summary:"A guided small-group ride through high mountain passes, quiet villages and roads worth remembering.",
    highlights:["Lead and sweep riders","Support vehicle","Pre-ride briefing and checks"],
    itinerary:[{day:"Day 1",title:"Meet the riding crew",detail:"Bike handover, briefing and a short acclimatisation ride."},{day:"Day 2",title:"Into the valley",detail:"Ride through dramatic mountain landscapes."},{day:"Day 3",title:"The high-road day",detail:"A guided ride with planned rest stops."},{day:"Day 4",title:"Village roads",detail:"Explore local life and return to base."},{day:"Day 5",title:"Ride home",detail:"Breakfast and departure."}],
    includes:["Motorcycle rental","Fuel allowance","Support vehicle","Tour leader","Accommodation"]
  },
  {
    id:"tour-004",slug:"japan-culture-and-city",title:"Japan, a thousand little details",location:"Tokyo · Kyoto · Osaka",country:"Japan",
    category:"Holiday packages",duration:"8 days · 7 nights",price:128000,oldPrice:139000,rating:5.0,reviewCount:51,
    image:"https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85",
    imageAlt:"Kyoto pagoda framed by cherry blossoms",tag:"Limited offer",offerEndsAt:dateFromNow(5),
    summary:"A considered first journey through Japan, balancing iconic cities with smaller cultural moments.",
    highlights:["Tokyo and Kyoto stays","Guided cultural walk","Rail pass guidance"],
    itinerary:[{day:"Day 1",title:"Arrive in Tokyo",detail:"Airport arrival and hotel check-in."},{day:"Day 2",title:"Tokyo neighbourhoods",detail:"A guided walk through contrasting districts."},{day:"Day 3",title:"On the rails",detail:"Travel to Kyoto and settle in."},{day:"Day 4",title:"Old Kyoto",detail:"Temples, lanes and seasonal food."},{day:"Day 5",title:"A slower day",detail:"Optional cultural experience."},{day:"Day 6",title:"Osaka flavours",detail:"Transfer to Osaka and explore local food."},{day:"Day 7",title:"Your final chapter",detail:"Open day for shopping and discovery."},{day:"Day 8",title:"Departure",detail:"Transfer for your flight home."}],
    includes:["7 nights accommodation","Selected breakfasts","Intercity transfers","Guided Kyoto walk"]
  },
  {
    id:"tour-005",slug:"college-goa-discovery",title:"Goa: learning outside the classroom",location:"Panaji · Old Goa",country:"India",
    category:"College IV",duration:"3 days · 2 nights",price:8990,rating:4.8,reviewCount:28,
    image:"https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85",
    imageAlt:"Goa coastline and beach village",tag:"Institutional groups",
    summary:"A well-coordinated student journey combining cultural learning, group time and dependable logistics.",
    highlights:["Institution-ready itinerary","Faculty coordinator support","Group transport"],
    itinerary:[{day:"Day 1",title:"Arrival and orientation",detail:"Group pickup, hotel check-in and heritage walk."},{day:"Day 2",title:"Discover Goa",detail:"Cultural visits and educational activities."},{day:"Day 3",title:"Return journey",detail:"Breakfast, checkout and departure."}],
    includes:["Group accommodation","Bus transfers","Coordinator support","Planned visits"]
  },
  {
    id:"tour-006",slug:"varanasi-sacred-river",title:"Varanasi, a journey inward",location:"Varanasi",country:"India",
    category:"Pilgrimage",duration:"4 days · 3 nights",price:16400,rating:4.9,reviewCount:77,
    image:"https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=85",
    imageAlt:"Varanasi ghats along the Ganges river",tag:"Thoughtfully guided",
    summary:"A gentle, guided pilgrimage with time for rituals, reflection and the living culture of the river city.",
    highlights:["Sunrise boat experience","Local pilgrimage host","Comfortable central stay"],
    itinerary:[{day:"Day 1",title:"Arrive in Varanasi",detail:"Airport pickup and a quiet evening."},{day:"Day 2",title:"The river at dawn",detail:"Sunrise boat ride and guided ghat walk."},{day:"Day 3",title:"Sacred city day",detail:"Temple visits and local experiences."},{day:"Day 4",title:"Departure",detail:"Breakfast and transfer."}],
    includes:["3 nights stay","Breakfast","Transfers","Local host"]
  },
  {
    id:"tour-007",slug:"meet-the-world-nepal",title:"Meet the world in Nepal",location:"Kathmandu · Pokhara",country:"Nepal",
    category:"Strangers trips",duration:"6 days · 5 nights",price:32900,rating:4.9,reviewCount:43,
    image:"https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85",
    imageAlt:"Himalayan mountain panorama in Nepal",tag:"8 places left",departure:"14 Feb 2027",
    summary:"Arrive solo, leave with stories and friends. A hosted small group for curious, open-minded travellers.",
    highlights:["Hosted group experience","Shared experiences, optional downtime","Pre-trip group introduction"],
    itinerary:[{day:"Day 1",title:"Meet in Kathmandu",detail:"Welcome dinner and introductions."},{day:"Day 2",title:"Explore the old city",detail:"A guided cultural day."},{day:"Day 3",title:"Travel to Pokhara",detail:"Scenic transfer and lakeside evening."},{day:"Day 4",title:"Mountain mornings",detail:"Optional viewpoints and open time."},{day:"Day 5",title:"A day together",detail:"Group activity and farewell dinner."},{day:"Day 6",title:"See you out there",detail:"Departure."}],
    includes:["5 nights accommodation","Selected meals","Group transfers","Trip host"]
  },
  {
    id:"tour-008",slug:"school-wayanad-nature",title:"Wayanad nature learning trail",location:"Wayanad",country:"India",
    category:"School tours",duration:"2 days · 1 night",price:4250,rating:4.8,reviewCount:19,
    image:"https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1200&q=85",
    imageAlt:"Forest nature trail in the Western Ghats",tag:"School groups",
    summary:"A structured nature and environment learning experience with clear coordination for teachers and parents.",
    highlights:["Age-appropriate learning","Teacher coordination","Safety and emergency plan"],
    itinerary:[{day:"Day 1",title:"Forest classroom",detail:"Guided nature trail and biodiversity learning."},{day:"Day 2",title:"Field notes and return",detail:"Reflection activity and return journey."}],
    includes:["Group transport","Stay and meals","Facilitator","Coordinator"]
  }
];

export const destinations = [
  { name: "Kerala", country: "India", count: 18, image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85", note: "Backwaters, tea hills and slow days" },
  { name: "Bali", country: "Indonesia", count: 12, image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=85", note: "Island rituals and ocean air" },
  { name: "Japan", country: "Japan", count: 9, image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=85", note: "Design, food and tradition" },
  { name: "Nepal", country: "Nepal", count: 7, image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=85", note: "Mountain culture and open skies" }
];

export const translations: Record<string, Record<string,string>> = {
  en: { explore:"Explore journeys", destinations:"Destinations", experiences:"Experiences", stories:"Our story", contact:"Contact", search:"Where would you like to go?", headline:"The world is closer than you think.", subhead:"Thoughtful holidays, meaningful group journeys and trips shaped around you.", discover:"Discover journeys", plan:"Plan my trip", popular:"Journeys worth taking", categories:"Find your kind of journey", viewAll:"View all journeys", why:"Travel well. Feel everything.", offer:"A little more reason to go", partner:"Share your love of travel. Earn a reward.", newsletter:"A good journey starts with a little inspiration.", name:"Your name", email:"Email address", send:"Send enquiry" },
  ml: { explore:"യാത്രകൾ കണ്ടെത്താം", destinations:"യാത്രാസ്ഥലങ്ങൾ", experiences:"അനുഭവങ്ങൾ", stories:"ഞങ്ങളുടെ കഥ", contact:"ബന്ധപ്പെടുക", search:"എവിടേക്കാണ് യാത്ര?", headline:"ലോകം നിങ്ങൾ കരുതുന്നതിലും അടുത്താണ്.", subhead:"ചിന്താപൂർവ്വം ഒരുക്കിയ അവധികൾ, കൂട്ടയാത്രകൾ, നിങ്ങൾക്കായി രൂപകൽപ്പന ചെയ്ത യാത്രകൾ.", discover:"യാത്രകൾ കാണുക", plan:"എന്റെ യാത്ര ഒരുക്കുക", popular:"തിരഞ്ഞെടുക്കപ്പെട്ട യാത്രകൾ", categories:"നിങ്ങളുടെ യാത്ര തിരഞ്ഞെടുക്കൂ", viewAll:"എല്ലാ യാത്രകളും", why:"നന്നായി യാത്ര ചെയ്യൂ. എല്ലാം അനുഭവിക്കൂ.", offer:"യാത്ര പോകാൻ ഒരു അധിക കാരണം", partner:"യാത്ര ഇഷ്ടം പങ്കിടൂ. റിവാർഡ് നേടൂ.", newsletter:"ഒരു നല്ല യാത്രയ്ക്ക് പ്രചോദനത്തോടെ തുടക്കം.", name:"പേര്", email:"ഇമെയിൽ", send:"അന്വേഷണം അയയ്ക്കുക" },
  ar: { explore:"اكتشف الرحلات", destinations:"الوجهات", experiences:"التجارب", stories:"قصتنا", contact:"اتصل بنا", search:"إلى أين ترغب في الذهاب؟", headline:"العالم أقرب مما تتخيل.", subhead:"عطلات مدروسة ورحلات جماعية ذات معنى وتجارب مصممة حولك.", discover:"اكتشف الرحلات", plan:"خطط لرحلتي", popular:"رحلات تستحق التجربة", categories:"اختر نوع رحلتك", viewAll:"عرض كل الرحلات", why:"سافر جيداً. عش كل لحظة.", offer:"سبب إضافي للانطلاق", partner:"شارك شغفك بالسفر واكسب مكافأة.", newsletter:"كل رحلة جميلة تبدأ بالإلهام.", name:"اسمك", email:"البريد الإلكتروني", send:"إرسال الاستفسار" },
  hi: { explore:"यात्राएँ खोजें", destinations:"गंतव्य", experiences:"अनुभव", stories:"हमारी कहानी", contact:"संपर्क", search:"आप कहाँ जाना चाहते हैं?", headline:"दुनिया आपकी सोच से भी करीब है।", subhead:"सोच-समझकर बनाई छुट्टियाँ, समूह यात्राएँ और आपके अनुसार तैयार सफर।", discover:"यात्राएँ देखें", plan:"मेरी यात्रा बनाएँ", popular:"यादगार यात्राएँ", categories:"अपनी यात्रा चुनें", viewAll:"सभी यात्राएँ", why:"अच्छी यात्रा करें। हर पल जिएँ।", offer:"जाने की एक और वजह", partner:"यात्रा का प्यार बाँटें और पुरस्कार पाएँ।", newsletter:"हर अच्छी यात्रा प्रेरणा से शुरू होती है।", name:"आपका नाम", email:"ईमेल", send:"पूछताछ भेजें" }
};
