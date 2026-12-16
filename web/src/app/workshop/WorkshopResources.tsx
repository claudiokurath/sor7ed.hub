"use client";

import { useEffect, useRef, useState } from "react";
import { workshopResources } from "./workshop-resources";
import suppliedArtwork from "./exact-workshop-art.json";
import { initialiseExactCatalogue } from "./exact-card-motion";
import "./exact-workshop.css";

const artwork: Record<string,{motion:string;art:string}> = suppliedArtwork;
const orderedResources = [...workshopResources].sort((a,b)=>Object.keys(artwork).indexOf(a.href)-Object.keys(artwork).indexOf(b.href));

/** Owner-supplied catalogue design; existing selected public resources remain authoritative. */
export default function WorkshopResources() {
  const catalogue = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  useEffect(() => catalogue.current ? initialiseExactCatalogue(catalogue.current) : undefined, []);
  useEffect(() => { catalogue.current?.dispatchEvent(new Event("catalogue-filter")); }, [filter,query]);
  const visible = (resource: typeof workshopResources[number]) => (filter === "all" || filter === "Published") && `${resource.title} ${resource.subtitle} ${resource.category}`.toLowerCase().includes(query.trim().toLowerCase());
  const count = workshopResources.filter(visible).length;
  return <div className="exact-tools" ref={catalogue}>
    <header>
      <p className="kicker">Planet SOR7ED · previews</p>
      <h1>Tools and guides</h1>
      <p className="lede">Hover a card, or scroll on your phone, to see it move. Live ones open their page.</p>
    </header>
    <div className="bar" role="toolbar" aria-label="Filter">
      {[["all","All"],["Published","Live"],["In progress","In progress"],["Draft","Draft"]].map(([value,label])=><button key={value} data-f={value} data-preview-local aria-pressed={filter===value} onClick={()=>setFilter(value ?? "all")}>{label}</button>)}
      <input type="search" placeholder="Search titles" aria-label="Search titles" value={query} onChange={e=>setQuery(e.target.value)} /><span className="count" aria-live="polite">{count} of {workshopResources.length}</span>
    </div>
    {(["tool","guide"] as const).map(kind=><section key={kind}>
      <h2 id={`workshop-${kind}s`}>The <span>{kind}s</span></h2>
      <div className="grid">{orderedResources.filter(r=>r.kind===kind).map(resource=><a className={`card ${kind}`} href={resource.href} key={resource.href} data-status="Published" data-q={`${resource.title} ${resource.subtitle} ${resource.category}`.toLowerCase()} hidden={!visible(resource)}>
        <div className="tag">{kind.toUpperCase()} · {resource.category}</div>
        <h3>{resource.title}</h3>
        {resource.subtitle ? <p className="sub">{resource.subtitle}</p> : null}
        <p className="intro">{resource.description}</p>
        <div className="cta"><span className="pill">{kind==="tool"?"TRY IT":"READ IT"} <b aria-hidden="true">→</b></span><span className="aside">{kind==="tool"?"Free to use.":"Takes a few minutes."}</span></div>
        <div className={`art ${artwork[resource.href]?.motion ?? ""}`} aria-hidden="true" dangerouslySetInnerHTML={{__html:artwork[resource.href]?.art ?? ""}} />
      </a>)}</div>
    </section>)}
    <footer>See it. Send it. SOR7ED.</footer>
  </div>;
}
