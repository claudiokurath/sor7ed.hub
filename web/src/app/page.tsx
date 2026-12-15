import type { Metadata } from "next";
import FeaturedQuizzes from "./_home/FeaturedQuizzes";
import HomeNav from "./_home/HomeNav";
import HeroVideo from "./_home/HeroVideo";
import HomeEntrances from "./_home/HomeEntrances";
import { Footer } from "./_home/Sections";
import "./_home/home.css";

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
 * Headline → Account/Workshop/Links cards → video → quizzes → footer.
 * Workshop and Links stay in the shared navigation menu.
 * Copy describes only what is live. Availability is not end-to-end delivery:
 * never imply that signing in or requesting confirms arrival in WhatsApp.
 */
export default function HomePage() {
 return (
      <div className="s7 s7--hub" id="top">
        <a className="s7-skip" href="#main">Skip to main content</a>
        <HomeNav />

        <main id="main">
          <section className="s7-home-intro" aria-labelledby="hero-title">
            <div className="s7-content-frame">
              <h1 id="hero-title">Find help.<br /><em>Keep what matters.</em></h1>
              <p>Explore Workshop, keep useful pages with Links, or return to your account.</p>
            </div>
          </section>
          <HomeEntrances />
          <section className="s7-wrap s7-hero" aria-label="SOR7ED welcome video">
            <HeroVideo />
          </section>

          <div className="s7-band--white s7-quiz-band">
            <FeaturedQuizzes />
          </div>

        </main>

        <Footer />
      </div>
 );
}
