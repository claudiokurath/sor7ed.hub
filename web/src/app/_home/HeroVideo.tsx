"use client";

import { useEffect, useRef, useState } from "react";

export default function HeroVideo({ kind = "hero" }: { kind?: "hero" | "links" | "workshop" }) {
  const video = useRef<HTMLVideoElement>(null);
  const [variant, setVariant] = useState<"mobile" | "desktop" | null>(null);
  const [paused, setPaused] = useState(true);
  const [autoplay, setAutoplay] = useState(false);
  const [muted, setMuted] = useState(true);
  // The latest upload batch replaces five clips; Links mobile keeps its existing version.
  const mediaVersion = kind === "links" && variant === "mobile" ? "v2" : "v3";
  const label = kind === "hero" ? "welcome video" : kind === "links" ? "Links video" : "Workshop video";

  useEffect(() => {
    setPaused(true);
    setMuted(true);
  }, [variant]);

  useEffect(() => {
    const screen = window.matchMedia("(max-width: 767px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setVariant(screen.matches ? "mobile" : "desktop");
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
    <div className="s7-video-hero">
      {variant && <>
        <video
          key={variant}
          ref={video}
          width={variant === "mobile" ? 1080 : 1920}
          height={variant === "mobile" ? 1920 : 1080}
          src={`/media/${kind}-${variant}-music-${mediaVersion}.mp4`}
          poster={`/media/${kind}-${variant}-music-${mediaVersion}-poster.jpg`}
          autoPlay={autoplay}
          loop
          muted
          playsInline
          preload="metadata"
          aria-label={`SOR7ED ${label}`}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onVolumeChange={() => setMuted(video.current?.muted ?? true)}
        />
        <div className="s7-video-hero-controls">
        <button
          className="s7-video-hero-toggle"
          type="button"
          aria-label={`${paused ? "Play" : "Pause"} ${label}`}
          onClick={() => {
            if (!video.current) return;
            if (video.current.paused) void video.current.play().catch(() => setPaused(true));
            else video.current.pause();
          }}
        >{paused ? "Play" : "Pause"}</button>
        <button
          className="s7-video-hero-toggle"
          type="button"
          aria-label={`${muted ? "Enable" : "Mute"} sound for ${label}`}
          aria-pressed={!muted}
          onClick={() => {
            if (!video.current) return;
            video.current.muted = !video.current.muted;
            setMuted(video.current.muted);
          }}
        >{muted ? "Sound on" : "Sound off"}</button>
        </div>
      </>}
    </div>
  );
}
