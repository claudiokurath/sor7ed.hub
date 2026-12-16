import type { Metadata } from "next";
import { ReferenceSite, ReferenceTitle } from "../_brand/ReferenceSite";

export const metadata: Metadata = {
  title: "About SOR7ED — Our company and vision",
  description:
    "Why SOR7ED exists: practical support for everyday life, and a simpler way to keep useful things close.",
  alternates: { canonical: "https://www.sor7ed.com/about" },
};

export default function AboutPage() {
  return <ReferenceSite mainId="about-main">
    <ReferenceTitle tag="About SOR7ED" title="Useful things. Less friction.">Practical support for brains that work differently.</ReferenceTitle>
    <section className="ref-column ref-section" id="vision"><p>SOR7ED brings our products and your member account together in one place. We make practical tools and ways to keep useful information close, so it’s easier to return to what helps.</p></section>
  </ReferenceSite>;
}
