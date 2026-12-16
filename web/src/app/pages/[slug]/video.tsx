'use client';
import {useEffect,useRef} from 'react';
export default function CmsVideo({src,poster,title}:{src:string;poster:string;title:string}) {
 const ref=useRef<HTMLVideoElement>(null);
 useEffect(()=>{const preference=matchMedia('(prefers-reduced-motion: reduce)');const update=()=>{if(preference.matches)ref.current?.pause();else void ref.current?.play().catch(()=>{});};update();preference.addEventListener('change',update);return()=>preference.removeEventListener('change',update)},[]);
 return <div className="s7-video-hero"><video ref={ref} src={src} poster={poster || undefined} controls muted loop playsInline preload="metadata" aria-label={`${title} video`} /></div>;
}
