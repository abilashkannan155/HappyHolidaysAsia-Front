import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, CheckCircle, MapPin, WhatsappLogo, BellRinging, Compass, SuitcaseRolling } from "@phosphor-icons/react";
import { tours } from "../data";
import { getWhatsAppUrl } from "../services/contactService";
import "./CustomerExperienceSuite.css";

const checklistItems = [
  "Passport validity checked",
  "Visa and entry requirements reviewed",
  "Flights and hotel confirmations saved",
  "Travel insurance arranged",
  "Airport transfers confirmed",
  "Local currency and payment options prepared",
  "Emergency contacts saved",
  "Weather and packing list reviewed",
];

const destinationDetails = [
  { name: "Kerala", country: "India", region: "South Asia", image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=85", description: "Backwaters, tea hills and slow days" },
  { name: "Bali", country: "Indonesia", region: "Southeast Asia", image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85", description: "Island rituals and ocean air" },
  { name: "Japan", country: "Japan", region: "East Asia", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=85", description: "Design, food and tradition" },
  { name: "Nepal", country: "Nepal", region: "South Asia", image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=85", description: "Mountain culture and open skies" },
  { name: "Vietnam", country: "Vietnam", region: "Southeast Asia", image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=900&q=85", description: "Old towns, food and coastline" },
  { name: "Sri Lanka", country: "Sri Lanka", region: "South Asia", image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=900&q=85", description: "Tea country and coastal escapes" },
  { name: "Italy", country: "Italy", region: "Europe", image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=900&q=85", description: "Coastal villages and timeless cities" },
  { name: "France", country: "France", region: "Europe", image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=85", description: "Art, food and celebrated landscapes" },
  { name: "Switzerland", country: "Switzerland", region: "Europe", image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=85", description: "Alpine rail journeys and mountain air" },
  { name: "South Africa", country: "South Africa", region: "Africa", image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=900&q=85", description: "Wildlife, coastlines and city culture" },
  { name: "Morocco", country: "Morocco", region: "Africa", image: "https://images.unsplash.com/photo-1489749798305-4e6e5a8c7c2f?auto=format&fit=crop&w=900&q=85", description: "Medinas, desert landscapes and craft" },
  { name: "United States", country: "United States", region: "North America", image: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=900&q=85", description: "Iconic cities and open-road escapes" },
  { name: "Canada", country: "Canada", region: "North America", image: "https://images.unsplash.com/photo-1503614472-8c93d56cdad7?auto=format&fit=crop&w=900&q=85", description: "Lakes, forests and mountain towns" },
  { name: "Brazil", country: "Brazil", region: "South America", image: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=900&q=85", description: "Rainforest, rhythm and coastal life" },
  { name: "Australia", country: "Australia", region: "Oceania", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85", description: "Harbour cities and vast landscapes" },
  { name: "New Zealand", country: "New Zealand", region: "Oceania", image: "https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=900&q=85", description: "Dramatic scenery and outdoor journeys" },
];

const money = (value: number) => "₹" + value.toLocaleString("en-IN");

export default function CustomerExperienceSuite({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [selectedTourId, setSelectedTourId] = useState(tours[0]?.id ?? "");
  const selectedTour = tours.find(tour => tour.id === selectedTourId) ?? tours[0];
  const [travellers, setTravellers] = useState(2);
  const [region, setRegion] = useState("All regions");
  const [alertEmail, setAlertEmail] = useState("");
  const [alertDestination, setAlertDestination] = useState("Any destination");
  const [alertSaved, setAlertSaved] = useState(false);
  const [checklist, setChecklist] = useState<boolean[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("hha:travel-checklist:v1") || "[]");
      return checklistItems.map((_, index) => Boolean(stored[index]));
    } catch { return checklistItems.map(() => false); }
  });
  const filteredDestinations = useMemo(() => destinationDetails.filter(item => region === "All regions" || item.region === region), [region]);
  const completedCount = checklist.filter(Boolean).length;
  const totalPrice = selectedTour ? selectedTour.price * travellers : 0;
  const comparison = selectedTour ? [
    { label: "Website-listed package", detail: "Based on the current demo catalogue price. Supplier availability, taxes and final inclusions must be confirmed before payment.", price: totalPrice, featured: true },
  ] : [];
