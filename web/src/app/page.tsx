import type { Metadata } from "next";
import FeaturedQuizzes from "./_home/FeaturedQuizzes";
import { ReferenceSite, ReferenceTitle } from "./_brand/ReferenceSite";
import SuppliedNavigationCards from "./_home/SuppliedNavigationCards";
import HeroVideo from "./_home/HeroVideo";

export const metadata: Metadata = {
 title: "SOR7ED — practical help, without shame",
 description: "Practical support for brains that work differently, without judgement or shame. Find help, keep something useful and return to your saved resources.",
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
 * Video → white introduction card → Workshop/Links cards → quizzes → footer.
 * Workshop and Links stay in the shared navigation menu.
 * Copy describes only what is live. Availability is not end-to-end delivery:
 * never imply that signing in or requesting confirms arrival in WhatsApp.
 */
export default function HomePage() {
 return <ReferenceSite>
   <section className="ref-column ref-video" aria-label="SOR7ED welcome video"><HeroVideo /></section>
   <ReferenceTitle media={false} blocks={false} tone="white" tag="SOR7ED · Find your next step" title="Find help. Keep what matters.">
     Explore Workshop, keep useful pages with Links, or return to your account.
   </ReferenceTitle>
   <SuppliedNavigationCards />
   <FeaturedQuizzes />
 </ReferenceSite>;
}
