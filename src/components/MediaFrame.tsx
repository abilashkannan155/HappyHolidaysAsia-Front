import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

type Props = { image: string; alt: string; video?: string; className?: string; fit?: "cover" | "contain" };

/** Keeps the poster immediate and attaches a video source only near the viewport. */
export default function MediaFrame({ image, alt, video, className = "", fit = "cover" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [loadVideo, setLoadVideo] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  useEffect(() => {
    if (!video || !root.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setLoadVideo(true); observer.disconnect(); }
    }, { rootMargin: "180px" });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [video]);
  return <div ref={root} className={"media-frame " + className} style={{ "--media-fit": fit } as CSSProperties}>
    <img className="media-frame-poster" src={image} alt={alt} loading="eager" decoding="async" />
    {video && loadVideo && !videoFailed && <video className="media-frame-video" src={video} poster={image} muted loop playsInline autoPlay preload="none" aria-hidden="true" onError={() => setVideoFailed(true)} />}
  </div>;
}
