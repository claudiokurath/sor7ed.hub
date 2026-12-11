import type { Metadata } from "next";
import FeaturedQuizzes from "./_home/FeaturedQuizzes";
import HubNavigationCards from "./_home/HubNavigationCards";
import HomeNav from "./_home/HomeNav";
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
 * Hub order (owner update, 9 December 2026):
 * mission and values → Workshop/Links on yellow → quizzes on white → footer.
 * Copy describes only what is live. Availability is not end-to-end delivery:
 * never imply that signing in or requesting confirms arrival in WhatsApp.
 */
export default function HomePage() {
 return (
      <div className="s7 s7--hub" id="top">
        <a className="s7-skip" href="#main">Skip to main content</a>
        <HomeNav />

        <main id="main">
          <section className="s7-wrap s7-hero" aria-labelledby="hero-title">
            <div className="s7-hero-copy">
              <h1 id="hero-title" className="s7-h1">
                <span className="s7-hero-line">Live your life</span>{" "}
                <span className="s7-hero-line">The <em>SOR7ED</em> way.</span>
              </h1>
              <p className="s7-lede">
                Practical support for brains that work differently. Clear tools, useful information and less pressure in everyday life.
              </p>
              <div className="s7-values-grid" id="about">
                <div><h2>No shame.</h2><p>Getting stuck does not make you lazy or a failure. You deserve useful help, without a lecture.</p></div>
                <div><h2>Make it easier.</h2><p>Clear information, practical tools and one manageable next step.</p></div>
                <div><h2>Your pace.</h2><p>Take what helps, leave what does not, and come back when you are ready.</p></div>
              </div>

            </div>
          </section>

          <section className="s7-hub-band s7-band--yellow s7-products" aria-labelledby="products-heading">
            <div className="s7-wrap">
              <h2 className="s7-products-heading" id="products-heading">Built for brains that work differently</h2>
              <HubNavigationCards />
            </div>
          </section>

          <div className="s7-band--white s7-quiz-band">
            <FeaturedQuizzes />
          </div>

        </main>

        <Footer />
      </div>
 );
}
