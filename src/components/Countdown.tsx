import { useEffect, useState } from "react";
import { Timer } from "@phosphor-icons/react";
import { getTranslations } from "../i18n";

export default function Countdown({ until, locale = "en", label }: { until: string; locale?: string; label?: string }) {
  const t = getTranslations(locale);
  const displayLabel = label ?? t.countdownOfferEnds;
  const target = new Date(until).getTime();
  const validTarget = Number.isFinite(target);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!validTarget || target <= Date.now()) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [target, validTarget]);

  if (!validTarget) return <div className="countdown countdown-unavailable" role="status">{t.countdownUnavailable}</div>;
  const remaining = Math.max(0, target - now);
  if (remaining === 0) return <div className="countdown countdown-ended" role="status">{t.countdownEnded}</div>;

  const units = [
    Math.floor(remaining / 86400000),
    Math.floor(remaining / 3600000) % 24,
    Math.floor(remaining / 60000) % 60,
    Math.floor(remaining / 1000) % 60,
  ];
  const names = [t.countdownDays, t.countdownHours, t.countdownMins, t.countdownSecs];
  return <div className="countdown" aria-label={displayLabel + ": " + units.map((value, index) => value + " " + names[index]).join(", ")}>
    <div className="countdown-label"><Timer size={15} aria-hidden="true"/>{displayLabel}</div>
    <div className="countdown-units" aria-hidden="true">{units.map((value, index) => <div key={names[index]}><strong>{String(value).padStart(2, "0")}</strong><small>{names[index]}</small></div>)}</div>
  </div>;
}
