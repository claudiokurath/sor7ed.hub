import Shell from "../../_consumer/Shell";
import { ButtonMaker } from "../../_button/ButtonMaker";

export const metadata = {
  title: "For websites — make your SOR7ED Button",
  alternates: { canonical: "https://www.sor7ed.com/button/make" },
  description: "Give readers a personal WhatsApp library and a route back to your original pages. Try the demo, customise your SOR7ED Button and copy the embed.",
};

export default function MakeButtonPage() {
  return (
    <Shell>
      <section style={{ maxWidth: 1120, margin: "48px auto 96px", padding: "0 24px" }}>
        <p style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.18em", textTransform: "uppercase", color: "#FFBA2E", margin: 0 }}>
          The Button · make it yours
        </p>
        <h1 style={{ fontFamily: "SOR7EDAnton, Anton, Impact, sans-serif", fontWeight: 400, textTransform: "uppercase", fontSize: "clamp(44px, 7vw, 88px)", lineHeight: 0.95, margin: "12px 0 16px" }}>
          Give useful pages a place in your readers’ <span style={{ color: "#FFBA2E" }}>WhatsApp.</span>
        </h1>
        <p style={{ fontSize: 19, lineHeight: 1.5, color: "#c9c9c9", maxWidth: 640, margin: "0 0 40px" }}>
          Readers keep a link in their own SOR7ED conversation and return to your original page when ready. You keep the destination, and can opt in to limited return signals in your dashboard. Measurement is off by default and does not prove that the original reader returned.
        </p>
        <p><a href="/links#demo" style={{display:"inline-flex",alignItems:"center",minHeight:48,padding:"12px 20px",background:"#FFBA2E",color:"#000",fontWeight:700}}>Try the interactive demo →</a></p>
        <p style={{color:"#d4d4d4",maxWidth:680}}>No sign-in or messages in the demo. For your live site, create a website account, verify domain ownership and copy your embed code. Readers use their existing SOR7ED account and connected WhatsApp.</p>
        <h2>Make the Button fit your website</h2>
        <p>Pick a style, colours and words below, then copy the snippet. The preview is a simulation, not confirmation of a real WhatsApp delivery.</p>
        <ButtonMaker />
      </section>
    </Shell>
  );
}
