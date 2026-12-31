import { useMemo, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import { ArrowUpRight, GlobeHemisphereWest, MagnifyingGlass, X } from "@phosphor-icons/react";

type Destination = { name: string; country: string; count: number; image: string; note: string };
type Props = { destinations: Destination[]; onNavigate: (view: string) => void; eyebrow?: string; heading?: string; description?: string; sectionId?: string; backgroundColor?: string; textColor?: string };
type MapDestination = Destination & { coordinates: [number, number]; region: string };

const destinationCoordinates: Record<string, { coordinates: [number, number]; region: string }> = {
  Kerala: { coordinates: [10.8505, 76.2711], region: "Asia" },
  Bali: { coordinates: [-8.4095, 115.1889], region: "Asia" },
  Japan: { coordinates: [36.2048, 138.2529], region: "Asia" },
  Nepal: { coordinates: [28.3949, 84.124], region: "Asia" },
  SriLanka: { coordinates: [7.8731, 80.7718], region: "Asia" },
  Vietnam: { coordinates: [14.0583, 108.2772], region: "Asia" },
  Thailand: { coordinates: [15.87, 100.9925], region: "Asia" },
  Bhutan: { coordinates: [27.5142, 90.4336], region: "Asia" },
  France: { coordinates: [46.2276, 2.2137], region: "Europe" },
  Italy: { coordinates: [41.8719, 12.5674], region: "Europe" },
  Switzerland: { coordinates: [46.8182, 8.2275], region: "Europe" },
  UAE: { coordinates: [23.4241, 53.8478], region: "Middle East" },
  "South Africa": { coordinates: [-30.5595, 22.9375], region: "Africa" },
  Australia: { coordinates: [-25.2744, 133.7751], region: "Oceania" },
  "United States": { coordinates: [37.0902, -95.7129], region: "Americas" }
};

const markerIcon = (active: boolean) => L.divIcon({
  className: "world-map-marker-shell",
  html: `<span class="world-map-marker${active ? " is-active" : ""}"><i></i></span>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17]
});

const regionOptions = ["All regions", "Asia", "Europe", "Middle East", "Africa", "Americas", "Oceania"];

export default function WorldDestinationExplorer({ destinations, onNavigate, eyebrow = "A WORLD OF POSSIBILITIES", heading = "Where will the map take you?", description = "Explore our destinations by region, find a place that inspires you and open its journeys.", sectionId, backgroundColor, textColor }: Props) {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All regions");
  const [activeName, setActiveName] = useState("");
  const mappedDestinations = useMemo(() => destinations.flatMap(destination => {
    const lookup = destinationCoordinates[destination.name] ?? destinationCoordinates[destination.country];
    return lookup ? [{ ...destination, ...lookup }] : [];
  }), [destinations]);
  const visibleDestinations = useMemo(() => mappedDestinations.filter(destination => {
    const matchesRegion = region === "All regions" || destination.region === region;
    const matchesSearch = (destination.name + " " + destination.country).toLowerCase().includes(search.trim().toLowerCase());
    return matchesRegion && matchesSearch;
  }), [mappedDestinations, region, search]);
  const active = visibleDestinations.find(destination => destination.name === activeName) ?? visibleDestinations[0];

  return <section className="world-discovery-section page-wrap" aria-labelledby="world-discovery-title" data-cms-section={sectionId} style={{ backgroundColor, color: textColor }}>
    <div className="world-discovery-heading">
      <div><span className="eyebrow">{eyebrow}</span><h2 id="world-discovery-title">{heading}</h2><p>{description}</p></div>
      <span className="world-discovery-count"><GlobeHemisphereWest size={18}/><strong>{mappedDestinations.length.toString().padStart(2, "0")}</strong><small>featured destinations</small></span>
    </div>
    <div className="world-map-toolbar">
      <label className="world-map-search"><MagnifyingGlass size={18}/><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search a country or destination" aria-label="Search map destinations"/>{search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={15}/></button>}</label>
      <div className="world-map-regions" role="group" aria-label="Filter destinations by region">{regionOptions.map(option => <button type="button" key={option} className={region === option ? "active" : ""} aria-pressed={region === option} onClick={() => setRegion(option)}>{option}</button>)}</div>
    </div>
    <div className="world-map-layout">
      <div className="world-map-canvas" aria-label="Interactive world map with destination markers">
        <MapContainer center={[19, 25]} zoom={2} minZoom={2} maxZoom={8} scrollWheelZoom={false} worldCopyJump className="travel-leaflet-map">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {visibleDestinations.map(destination => <Marker key={destination.name} position={destination.coordinates} title={destination.name + ", " + destination.country} alt={destination.name + ", " + destination.country} icon={markerIcon(active?.name === destination.name)} eventHandlers={{ click: () => setActiveName(destination.name) }}>
            <Popup><div className="world-map-popup"><strong>{destination.name}</strong><span>{destination.country} · {destination.count} journeys</span><button type="button" onClick={() => onNavigate("destination:" + destination.name)}>Explore destination <ArrowUpRight size={14}/></button></div></Popup>
          </Marker>)}
        </MapContainer>
        <div className="world-map-legend"><i/> Featured destinations <span>·</span> Select a pin to explore</div>
      </div>
      <aside className="world-map-feature" aria-live="polite">
        {active ? <><div className="world-map-feature-image"><img src={active.image} alt={active.name} loading="lazy"/><span>{active.region}</span></div><div className="world-map-feature-copy"><small>YOUR NEXT DISCOVERY</small><h3>{active.name}</h3><p>{active.note}</p><div className="world-map-feature-meta"><strong>{active.count}</strong><span>curated journeys</span></div><button type="button" onClick={() => onNavigate("destination:" + active.name)}>Explore {active.name} <ArrowUpRight size={17}/></button></div></> : <div className="world-map-empty"><GlobeHemisphereWest size={30}/><strong>No mapped destinations found</strong><p>Try another country or choose a different region.</p></div>}
      </aside>
    </div>
    <nav className="world-map-destination-list" aria-label="Browse mapped destinations" style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginTop: "1.25rem" }}>
      {visibleDestinations.map(destination => <button type="button" key={destination.name} aria-pressed={active?.name === destination.name} onClick={() => setActiveName(destination.name)} style={{ border: "1px solid currentColor", borderRadius: "999px", padding: "0.55rem 0.9rem", background: active?.name === destination.name ? "var(--brand-primary, #245f98)" : "transparent", color: active?.name === destination.name ? "#fff" : "inherit", cursor: "pointer" }}>{destination.name}</button>)}
    </nav>
    <p className="world-map-attribution-note">Map tiles require an internet connection. Map data © OpenStreetMap contributors.</p>
  </section>;
}
