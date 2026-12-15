import type { Metadata } from "next";
import WorkshopResources from "./WorkshopResources";
import HomeNav from "../_home/HomeNav";
import HeroVideo from "../_home/HeroVideo";
import { Footer } from "../_home/Sections";
import "../_home/home.css";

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
  return (
    <div className="s7" id="top">
      <a className="s7-skip" href="#workshop-main">Skip to content</a>
      <HomeNav innerPage />
      <main id="workshop-main">
        <section className="s7-workshop-hero" aria-labelledby="workshop-heading">
          <h1 className="s7-video-heading" id="workshop-heading">SOR7ED Workshop — practical tools and guides</h1>
          <HeroVideo kind="workshop" />
        </section>
        <section className="s7-wrap s7-tone-feature" aria-labelledby="tone-check-heading">
          <p className="s7-eyebrow">A pause before you hit send</p>
          <h2 className="s7-h2" id="tone-check-heading">The Tone Check</h2>
          <p className="s7-lede">Not sure how your message will land? Choose what you want to happen and get three ways to say it: direct, warm or concise.</p>
          <p>Nothing is sent for you. Your draft is shared with OpenAI only when you ask for suggestions.</p>
          <a className="s7-tone-link" href="https://www.planetsorted.com/tone-check">Try The Tone Check <span aria-hidden="true">→</span></a>
        </section>
        <section className="s7-section s7-band--white" aria-label="Guides and tools">
          <WorkshopResources />
        </section>
      </main>
      <Footer />
    </div>
  );
}
