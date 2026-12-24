import { useEffect, useState } from "react";
import { Timer } from "@phosphor-icons/react";

export default function Countdown({ until, label = "Offer ends in" }: { until: string; label?: string }) {
  const target = new Date(until).getTime();
  const validTarget = Number.isFinite(target);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!validTarget || target <= Date.now()) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [target, validTarget]);

  if (!validTarget) return <div className="countdown countdown-unavailable" role="status">Validity date unavailable</div>;
  const remaining = Math.max(0, target - now);
  if (remaining === 0) return <div className="countdown countdown-ended" role="status">This offer has ended</div>;

  const units = [
    Math.floor(remaining / 86400000),
    Math.floor(remaining / 3600000) % 24,
    Math.floor(remaining / 60000) % 60,
    Math.floor(remaining / 1000) % 60,
  ];
  const names = ["Days", "Hours", "Mins", "Secs"];
  return <div className="countdown" aria-label={label + ": " + units.map((value, index) => value + " " + names[index]).join(", ")}>
    <div className="countdown-label"><Timer size={15} aria-hidden="true"/>{label}</div>
    <div className="countdown-units" aria-hidden="true">{units.map((value, index) => <div key={names[index]}><strong>{String(value).padStart(2, "0")}</strong><small>{names[index]}</small></div>)}</div>
  </div>;
}
