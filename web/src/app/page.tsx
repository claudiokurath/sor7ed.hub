import type { Metadata } from "next";
import FeaturedQuizzes from "./_home/FeaturedQuizzes";
import HomeNav from "./_home/HomeNav";
import HeroVideo from "./_home/HeroVideo";
import { Footer } from "./_home/Sections";
import "./_home/home.css";

export const metadata: Metadata = {
 title: "SOR7ED — your useful pages, in WhatsApp",
 description: "Keep useful pages in the WhatsApp chat you already open. Return when you’re ready. Practical support for brains that work differently, without shame.",
 alternates: { canonical: "https://www.sor7ed.com" },
 openGraph: {
  type: "website",
  url: "https://www.sor7ed.com",
  siteName: "SOR7ED",
  title: "SOR7ED — your useful pages, in WhatsApp",
  description: "A personal library in the chat you already open. Come back when you’re ready.",
  images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "SOR7ED — Live your life the SOR7ED way." }],
 },
 twitter: {
  card: "summary_large_image",
  title: "SOR7ED — your useful pages, in WhatsApp",
  description: "A personal library in the chat you already open. Come back when you’re ready.",
  images: ["/opengraph-image"],
 },
};

/*
 * Hub order (owner update, 11 December 2026):
 * mission → quizzes on white → footer.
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
          <section className="s7-wrap s7-hero" aria-labelledby="hero-title">
            <div className="s7-hero-copy">
              <p className="s7-eyebrow">Keep what helps. No shame. Your pace.</p>
              <h1 id="hero-title" className="s7-h1">
                Useful pages. In the <em>WhatsApp chat</em> you already open.
              </h1>
              <p className="s7-lede">
                Keep an article, a recipe or a guide in your own SOR7ED conversation. Return when you’re ready. Practical support for brains that work differently, without pressure or shame.
              </p>
              <p className="s7-hero-detail">Instead of another bookmark folder, a Pocket-style reading list or a new app to remember, use the chat you already check.</p>
              <div className="s7-ctas">
                <a className="s7-btn s7-btn--primary" href="/links">Keep your first useful page →</a>
                <a className="s7-btn s7-btn--secondary" href="/links#demo">Try the demo · no sign-in</a>
                <a href="/account">Open your saved history</a>
              </div>
              <p className="s7-hero-detail">Real saves need a SOR7ED account and a WhatsApp connection. The demo sends nothing.</p>
            </div>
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
