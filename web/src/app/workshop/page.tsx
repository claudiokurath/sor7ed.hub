import type { Metadata } from "next";
import WorkshopResources from "./WorkshopResources";
import { ReferenceSite, ReferenceTitle } from "../_brand/ReferenceSite";
import HeroVideo from "../_home/HeroVideo";
import ExactReferenceFrame from "../_brand/ExactReferenceFrame";
import {isDesignPreview} from "../../lib/design-preview";

export const metadata: Metadata = {
  title: "ADHD Tools and Guides: The SOR7ED Workshop",
  description: "Browse every free SOR7ED tool and plain-language guide for ADHD and neurodivergent adults, from routines and masking to money and paperwork.",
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
    <section className="ref-section" aria-label="Guides and tools">{isDesignPreview() ? <ExactReferenceFrame name="catalogue" /> : <WorkshopResources />}</section>
  </ReferenceSite>;
}
