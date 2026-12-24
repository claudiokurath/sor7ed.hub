import {getWebsitePage} from "../lib/cms/pages";
import {CmsInline} from "../lib/cms/inline";
import type { Metadata } from "next";
import FeaturedQuizzes from "./_home/FeaturedQuizzes";
import { ReferenceSite, ReferenceTitle } from "./_brand/ReferenceSite";
import HeroVideo from "./_home/HeroVideo";

export const metadata: Metadata = {
 title: "SOR7ED: Practical ADHD Tools and Guides, Without Shame",
 description: "Free tools, plain-language guides and short quizzes for ADHD and neurodivergent adults. Practical help with overwhelm, decisions, money and everyday admin.",
 alternates: { canonical: "https://www.sor7ed.com" },
 openGraph: {
  type: "website",
  url: "https://www.sor7ed.com",
  siteName: "SOR7ED",
  title: "SOR7ED — Live your life the SOR7ED way.",
  description: "Find help. Keep something useful. Return to your saved resources.",
  images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "SOR7ED — Live your life the SOR7ED way." }],
 },
 twitter: {
  card: "summary_large_image",
  title: "SOR7ED — Live your life the SOR7ED way.",
  description: "Find help. Keep something useful. Return to your saved resources.",
  images: ["/opengraph-image"],
 },
};

/*
 * Hub order (owner update, 14 December 2026):
 * Video → white introduction card → Tools/Guides cards → quizzes → Links end card → footer.
 * Workshop and Links stay in the shared navigation menu.
 * Copy describes only what is live. Availability is not end-to-end delivery:
 * never imply that signing in or requesting confirms arrival in WhatsApp.
 */
export default async function HomePage() {
 const copy = await getWebsitePage("home");
 return <ReferenceSite endCardTag="Keep It by SOR7ED" endCardDescription="Keep It by SOR7ED helps you keep useful articles, videos and web pages in your WhatsApp chat, with saved history in your SOR7ED account.">
   <section className="ref-column ref-video" aria-label="SOR7ED welcome video"><HeroVideo /></section>
   <ReferenceTitle media={false} blocks={false} tone="white" tag="SOR7ED · Find your next step" title={copy?.title || "Built for the brain you’ve actually got. Right where you already are."}>
     {copy?.body ? <CmsInline text={copy.body} /> : <>The world wasn’t built for how a lot of brains actually work — so instead of yet another app to babysit, we built the opposite. <strong>Read something that actually gets it, try a practical tool, and request supported resources in WhatsApp to keep for later</strong> — a framework, a script, a plan you can genuinely use, not feel-good wallpaper. No download, no diagnosis, no “have you tried a planner?” bollocks — reading and the core tools are free.</>}
   </ReferenceTitle>
   <FeaturedQuizzes />
 </ReferenceSite>;
}
