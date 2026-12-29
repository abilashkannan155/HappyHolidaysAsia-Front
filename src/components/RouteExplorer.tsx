import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { ArrowRight, Compass, MapPin } from "@phosphor-icons/react";
import { getTranslations } from "../i18n";

type Props = { locations: string[]; country: string; locale?: string };
type RoutePoint = { name: string; coordinates: [number, number] };

const cityCoordinates: Record<string, [number, number]> = {
  Kochi: [9.9312, 76.2673], Munnar: [10.0889, 77.0595], Alleppey: [9.4981, 76.3388], Kumarakom: [9.6175, 76.4302],
  Ubud: [-8.5069, 115.2625], Uluwatu: [-8.8291, 115.0849],
  Manali: [32.2396, 77.1887], Jispa: [32.6762, 77.1753], Sissu: [32.4833, 77.1167],
  Tokyo: [35.6762, 139.6503], Kyoto: [35.0116, 135.7681], Osaka: [34.6937, 135.5023],
  Panaji: [15.4909, 73.8278], "Old Goa": [15.5009, 73.9114], Varanasi: [25.3176, 82.9739],
  Kathmandu: [27.7172, 85.324], Pokhara: [28.2096, 83.9856], Wayanad: [11.6854, 76.132],
};

const routeMarkerIcon = (index: number, active: boolean) => L.divIcon({
  className: "route-map-marker-shell",
  html: `<span class="route-map-marker${active ? " is-active" : ""}">${index + 1}</span>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17]
});

function FitRoute({ points }: { points: RoutePoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) map.fitBounds(L.latLngBounds(points.map(point => point.coordinates)), { padding: [42, 42], maxZoom: 8 });
    else if (points[0]) map.setView(points[0].coordinates, 7);
  }, [map, points]);
  return null;
}

function FocusRouteStop({ point }: { point: RoutePoint | undefined }) {
  const map = useMap();
  const hasMounted = useRef(false);
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    if (point) map.setView(point.coordinates, Math.max(map.getZoom(), 7), { animate: true });
  }, [map, point]);
  return null;
}

export default function RouteExplorer({ locations, country, locale = "en" }: Props) {
  const t = getTranslations(locale);
  const stops = useMemo(() => locations.map(name => name.trim()).filter(Boolean), [locations]);
  const points = useMemo(() => stops.flatMap(name => cityCoordinates[name] ? [{ name, coordinates: cityCoordinates[name] }] : []), [stops]);
  const [active, setActive] = useState(0);
  const activePoint = points[Math.min(active, Math.max(0, points.length - 1))];
  if (!stops.length) return null;

  return <section className="detail-route-explorer" aria-labelledby="route-explorer-heading">
    <div className="detail-route-explorer-heading"><div><span className="eyebrow">{t.routeEyebrow}</span><h2 id="route-explorer-heading">Explore your route</h2><p>See where each part of your journey takes place. Select a stop to focus the map.</p></div><span className="detail-route-country"><Compass/> {country}</span></div>
    {points.length ? <div className="detail-route-map-shell">
      <div className="detail-route-map" role="region" aria-label={`Interactive route map for ${country}`}>
        <MapContainer center={points[0].coordinates} zoom={6} minZoom={3} maxZoom={13} scrollWheelZoom={false} className="travel-leaflet-map route-leaflet-map">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
          <FitRoute points={points}/>
          <FocusRouteStop point={activePoint}/>
          {points.length > 1 && <Polyline positions={points.map(point => point.coordinates)} pathOptions={{ color: "#1764a7", weight: 4, opacity: 0.82, dashArray: "8 9" }}/>}
          {points.map((point, index) => <Marker key={point.name} position={point.coordinates} icon={routeMarkerIcon(index, active === index)} eventHandlers={{ click: () => setActive(index) }}>
            <Popup><div className="route-map-popup"><strong>{point.name}</strong><span>Stop {index + 1} of {points.length}</span></div></Popup>
          </Marker>)}
        </MapContainer>
        <div className="route-map-legend"><i/> Journey sequence <span>·</span> Select a stop below</div>
      </div>
      <div className="detail-route-stop-list">{points.map((point, index) => <button key={point.name + index} type="button" className={active === index ? "active" : ""} aria-pressed={active === index} onClick={() => setActive(index)}><span className="detail-route-stop-number">{String(index + 1).padStart(2, "0")}</span><span className="detail-route-stop-name">{point.name}<small>{index === 0 ? t.routeStart : index === points.length - 1 ? t.routeEnd : t.routeAlong}</small></span>{index < points.length - 1 && <ArrowRight className="detail-route-stop-arrow"/>}</button>)}</div>
      {activePoint && <div className="detail-route-selected"><MapPin/><span><small>SELECTED STOP · {active + 1}/{points.length}</small><strong>{activePoint.name}</strong><em>Approximate city-centre location</em></span></div>}
      {points.length !== stops.length && <p className="detail-route-disclaimer">The map shows stops with verified demo coordinates. The complete itinerary remains listed above.</p>}
    </div> : <div className="detail-route-map-fallback"><MapPin/><strong>Map locations are being prepared</strong><p>The itinerary and stop order are still available above. Geographic markers will appear when coordinates are added for this route.</p></div>}
    <p className="detail-route-disclaimer">Illustrative route connection between listed stops; actual transport paths, distances and travel times are not calculated. Map tiles © OpenStreetMap contributors.</p>
  </section>;
}
