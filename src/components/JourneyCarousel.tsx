import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import type { Tour } from "../data";
import TourCard from "./TourCard";

export default function JourneyCarousel({ tours, onOpen }: { tours: Tour[]; onOpen: (tour: Tour) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const element = track.current;
    if (!element) return;
    const card = element.querySelector<HTMLElement>(".tour-card");
    element.scrollBy({ left: direction * (card ? card.offsetWidth + 22 : 360), behavior: "smooth" });
  };
  if (!tours.length) return null;
  return <section className="journey-carousel-section">
    <div className="journey-carousel-heading page-wrap">
      <div><span className="eyebrow">TRAVELLER FAVOURITES</span><h2>Journeys worth coming back to.</h2><p>A considered collection of ways to see more of the world.</p></div>
      <div className="journey-carousel-controls">
        <button type="button" onClick={() => move(-1)} aria-label="Scroll journeys left"><ArrowLeft/></button>
        <button type="button" onClick={() => move(1)} aria-label="Scroll journeys right"><ArrowRight/></button>
      </div>
    </div>
    <div className="journey-carousel-track" ref={track} aria-label="Featured journeys">
      {tours.map(tour => <div className="journey-carousel-item" key={tour.id}><TourCard tour={tour} onOpen={onOpen}/></div>)}
    </div>
    <div className="journey-carousel-foot page-wrap"><span>Indicative prices · Sample catalogue journeys</span><span>Choose a journey to review its details</span></div>
  </section>;
}
