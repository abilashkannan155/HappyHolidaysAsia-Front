import { useMemo, useState } from "react";
import { MapPin, ArrowRight, Compass } from "@phosphor-icons/react";

type Props = { locations: string[]; country: string };

export default function RouteExplorer({ locations, country }: Props) {
  const stops = useMemo(() => locations.map((name) => name.trim()).filter(Boolean), [locations]);
  const [active, setActive] = useState(0);
  if (!stops.length) return null;
  const positions = stops.map((_, index) => {
    const t = stops.length === 1 ? 0.5 : index / (stops.length - 1);
    return { x: 54 + t * 492, y: 154 + Math.sin(t * Math.PI * 2) * 54 - Math.sin(t * Math.PI) * 28 };
  });
  const path = positions.map((point) => `${point.x},${point.y}`).join(" ");
  return <section className="detail-route-explorer" aria-labelledby="route-explorer-heading">
    <div className="detail-route-explorer-heading"><div><span className="eyebrow">EXPLORE THE ROUTE</span><h2 id="route-explorer-heading">Places along the way</h2><p>Follow the journey from one stop to the next and explore the itinerary sequence.</p></div><span className="detail-route-country"><Compass/> {country}</span></div>
    <div className="detail-route-map" role="group" aria-label="Illustrative route sequence, not a geographic map">
      <svg viewBox="0 0 600 260" role="img" aria-label={`Illustrative route sequence through ${stops.join(", ")}. Not to scale.`}>
        <defs><pattern id="route-grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M 30 0 L 0 0 0 30" fill="none" stroke="#dfe5dc" strokeWidth="1"/></pattern></defs>
        <rect width="600" height="260" fill="url(#route-grid)"/>
        <path d="M0 205 C100 175 120 245 220 205 S390 180 600 220" fill="none" stroke="#e8e4d8" strokeWidth="22" opacity=".65"/>
        <polyline points={path} fill="none" stroke="#8aa99a" strokeWidth="3" strokeDasharray="6 8" strokeLinecap="round" strokeLinejoin="round"/>
        {positions.map((point,index)=><g key={stops[index]}><circle cx={point.x} cy={point.y} r={active===index?17:12} fill={active===index?"#173f35":"#fff"} stroke={active===index?"#e5c98f":"#648779"} strokeWidth="3"/><text x={point.x} y={point.y+4} textAnchor="middle" fontSize="10" fontWeight="700" fill={active===index?"#f0d39d":"#365448"}>{index+1}</text></g>)}
      </svg>
      <div className="detail-route-map-caption"><span><i/> Route order</span><small>Illustrative sequence · not geographically plotted or to scale</small></div>
    </div>
    <div className="detail-route-stop-list">{stops.map((stop,index)=><button key={stop+index} type="button" className={active===index?"active":""} aria-pressed={active===index} onClick={()=>setActive(index)}><span className="detail-route-stop-number">{String(index+1).padStart(2,"0")}</span><span className="detail-route-stop-name">{stop}<small>{index===0?"Journey begins":index===stops.length-1?"Journey ends":"Along the way"}</small></span>{index<stops.length-1&&<ArrowRight className="detail-route-stop-arrow"/>}</button>)}</div>
    <div className="detail-route-selected"><MapPin/><span><small>SELECTED STOP</small><strong>{stops[active]}</strong><em>{active===0?"Arrival point in the sample route":active===stops.length-1?"Final stop in the sample route":"An intermediate stop in the sample route"}</em></span></div>
    <p className="detail-route-disclaimer">This is a visual route sequence based on the destinations named in the package preview. It is not a live map, navigation tool, measured route or confirmation of the order of travel. Final routing is shared with your quotation.</p>
  </section>;
}
