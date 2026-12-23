import { useEffect, useState } from "react";
import { Timer } from "@phosphor-icons/react";
export default function Countdown({ until, label="Offer ends in" }: { until:string; label?:string }) {
  const [now,setNow] = useState(Date.now());
  useEffect(()=>{ const id=window.setInterval(()=>setNow(Date.now()),1000); return ()=>window.clearInterval(id); },[]);
  const remaining=Math.max(0,new Date(until).getTime()-now);
  const units=[Math.floor(remaining/86400000),Math.floor(remaining/3600000)%24,Math.floor(remaining/60000)%60,Math.floor(remaining/1000)%60];
  const names=["Days","Hours","Mins","Secs"];
  return <div className="countdown" aria-label={label+" "+units.join(" ")}>
    <div className="countdown-label"><Timer size={15}/>{label}</div>
    <div className="countdown-units">{units.map((n,i)=><div key={names[i]}><strong>{String(n).padStart(2,"0")}</strong><small>{names[i]}</small></div>)}</div>
  </div>;
}
