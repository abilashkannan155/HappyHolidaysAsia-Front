import { useEffect, useRef, useState } from "react";
import type { Tour } from "../data";
import TourCard from "./TourCard";

export default function JourneyCarousel({ tours, onOpen }: { tours: Tour[]; onOpen: (tour: Tour) => void }) {
  const [paused, setPaused] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const [duration, setDuration] = useState(100);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const updateDuration = () => {
      const halfWidth = element.scrollWidth / 2;
      // Keep the marquee deliberately unhurried: roughly 34px per second.
      setDuration(Math.max(70, Math.min(180, halfWidth / 34)));
    };
    updateDuration();
    const observer = new ResizeObserver(updateDuration);
    observer.observe(element);
    return () => observer.disconnect();
  }, [tours.length]);

  if (!tours.length) return null;
  return <section className="journey-carousel-section">
    <div className="journey-carousel-heading page-wrap">
      <div><span className="eyebrow">TRAVELLER FAVOURITES</span><h2>Journeys worth coming back to.</h2><p>A considered collection of ways to see more of the world.</p></div>
    </div>
    <div className="journey-carousel-window" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}>
      <div className="journey-carousel-track journey-carousel-marquee" ref={track} style={{ animationDuration: duration + "s", animationPlayState: paused ? "paused" : "running" }} aria-label="Featured journeys">
        <div className="journey-carousel-group">
          {tours.map(tour => <div className="journey-carousel-item" key={tour.id}><TourCard tour={tour} onOpen={onOpen}/></div>)}
        </div>
        <div className="journey-carousel-group" aria-hidden="true" inert>
          {tours.map(tour => <div className="journey-carousel-item" key={"repeat-" + tour.id}><TourCard tour={tour} onOpen={onOpen}/></div>)}
        </div>
      </div>
    </div>
    <div className="journey-carousel-foot page-wrap"><span>Indicative prices · Sample catalogue journeys</span><span>Choose a journey to review its details</span></div>
  </section>;
}
