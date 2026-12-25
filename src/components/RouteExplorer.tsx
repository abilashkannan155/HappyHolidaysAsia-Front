import { useMemo, useState } from "react";
import { MapPin, ArrowRight, Compass } from "@phosphor-icons/react";
import { getTranslations } from "../i18n";

type Props = { locations: string[]; country: string; locale?: string };

export default function RouteExplorer({ locations, country, locale = "en" }: Props) {
  const t = getTranslations(locale);
  const stops = useMemo(() => locations.map((name) => name.trim()).filter(Boolean), [locations]);
  const [active, setActive] = useState(0);
  if (!stops.length) return null;
  const positions = stops.map((_, index) => {
    const t = stops.length === 1 ? 0.5 : index / (stops.length - 1);
    return { x: 54 + t * 492, y: 154 + Math.sin(t * Math.PI * 2) * 54 - Math.sin(t * Math.PI) * 28 };
  });
  const path = positions.map((point) => `${point.x},${point.y}`).join(" ");
  return <section className="detail-route-explorer" aria-labelledby="route-explorer-heading">
    <div className="detail-route-explorer-heading"><div><span className="eyebrow">{t.routeEyebrow}</span><h2 id="route-explorer-heading">{t.routeTitle}</h2><p>{t.routeIntro}</p></div><span className="detail-route-country"><Compass/> {country}</span></div>
    <div className="detail-route-map" role="group" aria-label={t.routeMapAria}>
      <svg viewBox="0 0 600 260" role="img" aria-label={t.routeMapDescription+" "+stops.join(", ")}>
        <defs><pattern id="route-grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M 30 0 L 0 0 0 30" fill="none" stroke="#dfe5dc" strokeWidth="1"/></pattern></defs>
        <rect width="600" height="260" fill="url(#route-grid)"/>
        <path d="M0 205 C100 175 120 245 220 205 S390 180 600 220" fill="none" stroke="#e8e4d8" strokeWidth="22" opacity=".65"/>
        <polyline points={path} fill="none" stroke="#8aa99a" strokeWidth="3" strokeDasharray="6 8" strokeLinecap="round" strokeLinejoin="round"/>
        {positions.map((point,index)=><g key={stops[index]}><circle cx={point.x} cy={point.y} r={active===index?17:12} fill={active===index?"#173f35":"#fff"} stroke={active===index?"#e5c98f":"#648779"} strokeWidth="3"/><text x={point.x} y={point.y+4} textAnchor="middle" fontSize="10" fontWeight="700" fill={active===index?"#f0d39d":"#365448"}>{index+1}</text></g>)}
      </svg>
      <div className="detail-route-map-caption"><span><i/> {t.routeOrder}</span><small>{t.routeSequenceNote}</small></div>
    </div>
    <div className="detail-route-stop-list">{stops.map((stop,index)=><button key={stop+index} type="button" className={active===index?"active":""} aria-pressed={active===index} onClick={()=>setActive(index)}><span className="detail-route-stop-number">{String(index+1).padStart(2,"0")}</span><span className="detail-route-stop-name">{stop}<small>{index===0?t.routeStart:index===stops.length-1?t.routeEnd:t.routeAlong}</small></span>{index<stops.length-1&&<ArrowRight className="detail-route-stop-arrow"/>}</button>)}</div>
    <div className="detail-route-selected"><MapPin/><span><small>{t.routeSelectedStop}</small><strong>{stops[active]}</strong><em>{active===0?t.routeArrival:active===stops.length-1?t.routeFinal:t.routeIntermediate}</em></span></div>
    <p className="detail-route-disclaimer">{t.routeDisclaimer}</p>
  </section>;
}
