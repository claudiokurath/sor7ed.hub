import Shell from "../../_consumer/Shell";
import { ReferenceTitle } from "../../_brand/ReferenceSite";
import { ButtonMaker } from "../../_button/ButtonMaker";

export const metadata = {
  title: "Make your own Button | SOR7ED",
  alternates: { canonical: "https://www.sor7ed.com/button/make" },
  description: "Pick a style, your colours and your words. The scribble still turns into a tick.",
};

export default function MakeButtonPage() {
  return (
    <Shell>
      <ReferenceTitle tag="The Button · Make it yours" title="What would your readers tap?">
        Pick a style, your colours and your words. Whatever you choose, the scribble still winds itself into a tick when the save lands.
      </ReferenceTitle>
      <section className="ref-maker-content">
        <p>Readers can keep your page in the chat they already open instead of losing it. Return signals are optional and off by default.</p>
        <p><a href="/links#demo" style={{ color: "#FFBA2E", display: "inline-flex", alignItems: "center", minHeight: 44 }}>Try the interactive demo →</a></p>
        <ButtonMaker />
      </section>
    </Shell>
  );
}
