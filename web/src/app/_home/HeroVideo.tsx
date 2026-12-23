"use client";

import { useEffect, useRef, useState } from "react";

export default function HeroVideo({ kind = "hero" }: { kind?: "hero" | "links" | "workshop" | "account" }) {
  const video = useRef<HTMLVideoElement>(null);
  const [variant, setVariant] = useState<"desktop" | "mobile" | null>(null);
  const [paused, setPaused] = useState(true);
  const [autoplay, setAutoplay] = useState(false);
  const [muted, setMuted] = useState(true);
  const mediaVersion = variant === "mobile" ? "v6" : "v5";
  const posterVersion = variant === "mobile" ? "v7" : "v5";
  const portrait = variant === "mobile" && kind !== "account";
  const tourName = `sor7ed-tour-${variant === "mobile" ? "9x16" : "16x9"}-v1`;
  const mediaName = kind === "hero" ? tourName : kind === "account" ? "account-desktop-music-v1" : `${kind}-${variant}-music-${mediaVersion}`;
  const posterName = kind === "hero" ? tourName : kind === "account" ? "account-desktop-music-v1" : `${kind}-${variant}-music-${posterVersion}`;
  const label = kind === "hero" ? "welcome video" : kind === "links" ? "Links video" : kind === "account" ? "Account video" : "Workshop video";

  useEffect(() => {
    setPaused(true);
    setMuted(true);
  }, [variant]);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 600px)");
    const update = () => {
      setVariant(mobile.matches ? "mobile" : "desktop");
      setAutoplay(!motion.matches);
      if (motion.matches) video.current?.pause();
    };
    update();
    motion.addEventListener("change", update);
    mobile.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      mobile.removeEventListener("change", update);
    };
  }, []);

  return (
    <div className="s7-video-hero" data-responsive-video data-video-format={kind === "account" ? "landscape" : "responsive"}>
      {variant && <>
        <video
          key={variant}
          ref={video}
          width={portrait ? 1080 : 1920}
          height={portrait ? 1920 : 1080}
          src={`/media/${mediaName}.mp4`}
          poster={`/media/${posterName}-poster.jpg`}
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
          title={paused ? "Play video" : "Pause video"}
          aria-label={`${paused ? "Play" : "Pause"} ${label}`}
          onClick={() => {
            if (!video.current) return;
            if (video.current.paused) void video.current.play().catch(() => setPaused(true));
            else video.current.pause();
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            {paused ? <path d="m8 5 11 7-11 7V5Z" /> : <><path d="M8 5v14M16 5v14" /></>}
          </svg>
        </button>
        <button
          className="s7-video-hero-toggle"
          type="button"
          title={muted ? "Turn sound on" : "Mute sound"}
          aria-label={`${muted ? "Enable" : "Mute"} sound for ${label}`}
          aria-pressed={!muted}
          onClick={() => {
            if (!video.current) return;
            video.current.muted = !video.current.muted;
            setMuted(video.current.muted);
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d="m11 5-5 4H3v6h3l5 4V5Z" />
            {muted ? <path d="m17 9 5 6m0-6-5 6" /> : <><path d="M15 8.5a5 5 0 0 1 0 7M18.5 5a10 10 0 0 1 0 14" /></>}
          </svg>
        </button>
        </div>
      </>}
    </div>
  );
}
