import type { Metadata } from "next";
import WorkshopResources from "./WorkshopResources";
import { ReferenceSite, ReferenceTitle, ReferenceHeading, OverviewBlocks } from "../_brand/ReferenceSite";
import HeroVideo from "../_home/HeroVideo";
import ExactReferenceFrame from "../_brand/ExactReferenceFrame";
import {isDesignPreview} from "../../lib/design-preview";

export const metadata: Metadata = {
  title: "SOR7ED Workshop — practical tools and guides",
  description: "Practical tools and guides for brains that work differently. Explore at your own pace.",
  openGraph: {
    type: "website",
    url: "https://www.sor7ed.com/workshop",
    siteName: "SOR7ED",
    title: "SOR7ED Workshop — tools and guides",
    description: "Free tools and plain-language guides to make everyday life a little easier. Explore at your own pace.",
  },
  twitter: {
    card: "summary_large_image",
    title: "SOR7ED Workshop — tools and guides",
    description: "Free tools and plain-language guides to make everyday life a little easier. Explore at your own pace.",
    images: ["/workshop/opengraph-image"],
  },
  alternates: { canonical: "https://www.sor7ed.com/workshop" },
};

export default function WorkshopPage() {
  return <ReferenceSite mainId="workshop-main">
    <section className="ref-column ref-video" aria-label="SOR7ED Workshop introduction"><HeroVideo kind="workshop" /></section>
    <ReferenceTitle media={false} blocks={false} tone="white" tag="SOR7ED Workshop" title="Where do you even start?">Tools and plain-language guides. Use what helps, at your pace.</ReferenceTitle>
    <section className="ref-column" aria-labelledby="tone-check-heading">
      <h2 className="ref-heading" id="tone-check-heading"><ReferenceHeading>The Tone Check</ReferenceHeading></h2>
      <p>Not sure how your message will land? Choose what you want to happen and get three ways to say it: direct, warm or concise.</p>
      <p className="ref-note">Nothing is sent for you. Your draft is shared with OpenAI only when you ask for suggestions.</p>
      <a className="ref-btn" href="https://www.planetsorted.com/tone-check">Try The Tone Check <span aria-hidden="true">→</span></a>
    </section>
    <OverviewBlocks items={[{title:"Tools",copy:"One useful next step.",href:"https://www.planetsorted.com/tools"},{title:"Guides",copy:"Plain-language practical help.",href:"https://www.planetsorted.com/guidebooks"},{title:"Account",copy:"Your saved things.",href:"/account"}]} />
    <section className="ref-section" aria-label="Guides and tools">{isDesignPreview() ? <ExactReferenceFrame name="catalogue" /> : <WorkshopResources />}</section>
  </ReferenceSite>;
}
