import { LibraryGuide } from "../_library/LibraryGuide";
import type { Metadata } from "next";
import { ReferenceSite, ReferenceTitle, ReferenceHeading } from "../_brand/ReferenceSite";
import HeroVideo from "../_home/HeroVideo";
import StepCards from "./StepCards";
import ExactReferenceFrame from "../_brand/ExactReferenceFrame";
import {isDesignPreview} from "../../lib/design-preview";

const storeUrl =
  "https://chromewebstore.google.com/detail/plljajhlkagokdjdmajiichjcjhmnhef";

export const metadata: Metadata = {
  title: "Keep It by SOR7ED: Save Links to WhatsApp",
  description:
    "Save articles, videos and web pages to your own WhatsApp chat in one tap. Free browser extension for Chrome and Firefox, with saved history in your account.",
  alternates: { canonical: "https://www.sor7ed.com/keepit" },
  openGraph: {
    type: "website",
    url: "https://www.sor7ed.com/keepit",
    title: "Keep It by SOR7ED — See it. Send it. SOR7ED.",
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
    title: "Keep It by SOR7ED",
    images: ["/links-preview.png"],
  },
};

export default function LinksPage() {
  return <ReferenceSite mainId="links-main" endCard={false}>
    <section className="ref-column ref-video" aria-label="Keep It by SOR7ED introduction"><HeroVideo kind="links" /></section>
    <ReferenceTitle media={false} blocks={false} tone="white" tag="Keep It by SOR7ED" title="Where did that link go?">Keep the useful bit close so you can return to it when you’re ready. Less hunting, less pressure.</ReferenceTitle>
    {isDesignPreview() ? <ExactReferenceFrame name="steps" /> : <StepCards />}
    <div className="ref-column ref-section"><LibraryGuide /></div>
    <section className="ref-column" aria-labelledby="yours-heading">
      <h2 className="ref-heading" id="yours-heading"><ReferenceHeading>Less hunting. Less pressure.</ReferenceHeading></h2>
      <p>Keep the useful things that otherwise disappear into open tabs, screenshots and “I’ll find it later”. Revisit or remove saved links from your central SOR7ED account.</p>
      <a className="ref-btn" href="/account">Go to your account <span aria-hidden="true">→</span></a>
      <div className="ref-questions">
        <details><summary>Do I need an account?</summary><p>Yes. Sign in to SOR7ED and connect WhatsApp when prompted. You may occasionally need to reconnect before sending. Planet SOR7ED’s tools and guides website has no separate member sign-in.</p></details>
        <details><summary>Will every link have an image?</summary><p>Link previews depend on the original website and WhatsApp. Private pages and missing images can prevent a preview from appearing.</p></details>
        <details><summary>Does it watch everything I browse?</summary><p>No. The extension captures the page or link you choose when you click it. It does not continuously monitor your browsing history. Read the privacy policy for details about saved-link data.</p></details>
        <details><summary>Can I install it on my phone?</summary><p>The extension is available for desktop Chrome and Firefox. Once a link is sent, you can open it in WhatsApp on your phone.</p></details>
      </div>
      <section className="ref-next" aria-labelledby="install-heading">
        <span className="ref-tag">Keep It by SOR7ED</span>
        <h2 id="install-heading">Keep your next useful link.</h2>
        <p>For desktop Chrome and Firefox. A SOR7ED account and WhatsApp connection are required.</p>
        <div className="ref-install-actions"><a className="ref-btn" href={storeUrl}>Add to Chrome <span aria-hidden="true">↗</span></a><a className="ref-btn" href="https://addons.mozilla.org/en-GB/firefox/addon/links-by-sor7ed/">Add to Firefox <span aria-hidden="true">↗</span></a></div>
      </section>
    </section>
  </ReferenceSite>;
}
