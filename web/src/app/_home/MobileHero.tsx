"use client";

import { useEffect, useRef, useState } from "react";

export default function MobileHero() {
  const video = useRef<HTMLVideoElement>(null);
  const [mobile, setMobile] = useState(false);
  const [paused, setPaused] = useState(true);
  const [autoplay, setAutoplay] = useState(false);

  useEffect(() => {
    const screen = window.matchMedia("(max-width: 767px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setMobile(screen.matches);
      setAutoplay(!motion.matches);
      if (motion.matches) video.current?.pause();
    };
    update();
    screen.addEventListener("change", update);
    motion.addEventListener("change", update);
    return () => {
      screen.removeEventListener("change", update);
      motion.removeEventListener("change", update);
    };
  }, []);

  return (
    <div className="s7-mobile-hero">
      {mobile && <>
        <video
          ref={video}
          width={1080}
          height={1920}
          src="/media/hero-mobile.mp4"
          poster="/media/hero-mobile-poster.jpg"
          autoPlay={autoplay}
          loop
          muted
          playsInline
          preload="metadata"
          aria-label="SOR7ED welcome video"
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
        />
        <button
          className="s7-mobile-hero-toggle"
          type="button"
          aria-label={paused ? "Play welcome video" : "Pause welcome video"}
          onClick={() => {
            if (!video.current) return;
            if (video.current.paused) void video.current.play().catch(() => setPaused(true));
            else video.current.pause();
          }}
        >{paused ? "Play" : "Pause"}</button>
      </>}
    </div>
  );
}
