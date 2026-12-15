import { LibraryGuide } from "../_library/LibraryGuide";
import type { Metadata } from "next";
import { ReferenceSite, ReferenceTitle, ReferenceHeading } from "../_brand/ReferenceSite";
import HeroDemo from "../_home/HeroDemo";
import HeroVideo from "../_home/HeroVideo";
import StepCards from "./StepCards";

const storeUrl =
  "https://chromewebstore.google.com/detail/plljajhlkagokdjdmajiichjcjhmnhef";

export const metadata: Metadata = {
  title: "Links by SOR7ED",
  description:
    "That article you meant to read. That video worth another look. Keep useful links in WhatsApp with Links by SOR7ED.",
  alternates: { canonical: "https://www.sor7ed.com/links" },
  openGraph: {
    type: "website",
    url: "https://www.sor7ed.com/links",
    title: "Links by SOR7ED — See it. Send it. SOR7ED.",
    description:
      "Give useful links a place you'll remember to check: your WhatsApp thread.",
    images: [
      {
        url: "/links-preview.png",
        width: 1200,
        height: 630,
        alt: "White scribble beside yellow LINKS. See it. Send it. SOR7ED.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Links by SOR7ED",
    images: ["/links-preview.png"],
  },
};

export default function LinksPage() {
  return <ReferenceSite mainId="links-main">
    <ReferenceTitle tag="Links by SOR7ED" title="Where did that link go?">Keep the useful bit close so you can return to it when you’re ready. Less hunting, less pressure.</ReferenceTitle>
    <section className="ref-column ref-video" aria-label="Links by SOR7ED introduction"><HeroVideo kind="links" /></section>
    <section className="ref-column" aria-labelledby="how-heading">
      <h2 className="ref-heading" id="how-heading"><ReferenceHeading>Three small steps.</ReferenceHeading></h2>
      <StepCards />
    </section>
    <div className="ref-column ref-section"><LibraryGuide /></div>
    <section id="demo" className="ref-column ref-section" aria-label="Try saving a sample link"><HeroDemo /></section>
    <section className="ref-column" aria-labelledby="yours-heading">
      <h2 className="ref-heading" id="yours-heading"><ReferenceHeading>Less hunting. Less pressure.</ReferenceHeading></h2>
      <p>Keep the useful things that otherwise disappear into open tabs, screenshots and “I’ll find it later”. Revisit or remove saved links from your central SOR7ED account.</p>
      <a className="ref-btn" href="/account">Go to your account <span aria-hidden="true">→</span></a>
      <div className="ref-questions">
        <details><summary>Do I need an account?</summary><p>Yes. Sign in to SOR7ED and connect WhatsApp when prompted. You may occasionally need to reconnect before sending. Planet SOR7ED’s tools and guides website has no separate member sign-in.</p></details>
        <details><summary>Will every link have an image?</summary><p>Link previews depend on the original website and WhatsApp. Private pages and missing images can prevent a preview from appearing.</p></details>
        <details><summary>Does it watch everything I browse?</summary><p>No. The extension captures the page or link you choose when you click it. It does not continuously monitor your browsing history. Read the privacy policy for details about saved-link data.</p></details>
        <details><summary>Can I install it on my phone?</summary><p>This extension is for desktop Chrome. Once a link is sent, you can open it in WhatsApp on your phone.</p></details>
      </div>
      <section className="ref-next" aria-labelledby="install-heading">
        <span className="ref-tag">Links by SOR7ED</span>
        <h2 id="install-heading">Keep your next useful link.</h2>
        <p>For desktop Chrome. A SOR7ED account and WhatsApp connection are required.</p>
        <a className="ref-btn" href={storeUrl}>Add to Chrome <span aria-hidden="true">↗</span></a>
      </section>
    </section>
  </ReferenceSite>;
}
