import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function socialPreview(workshop = false) {
  const [logo, anton, jost] = await Promise.all([
    readFile(join(process.cwd(), "public/static/sor7ed-logo-white.png")),
    readFile(join(process.cwd(), "public/fonts/Anton-Regular.ttf")),
    readFile(join(process.cwd(), "public/fonts/Jost-Latin.ttf")),
  ]);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#000000", fontFamily: "Jost", color: "white", padding: "52px 70px", textAlign: "center" }}>
      <img src={`data:image/png;base64,${logo.toString("base64")}`} alt="SOR7ED" width={380} height={89} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontFamily: "Anton", fontSize: workshop ? 106 : 76, lineHeight: 1.15, marginTop: 44 }}>
        <div style={{ display: "flex", color: workshop ? "#FFBA2E" : "white" }}>{workshop ? "WORKSHOP" : "LIVE YOUR LIFE"}</div>
        {!workshop && <div style={{ display: "flex", color: "#FFBA2E" }}>THE SOR7ED WAY.</div>}
      </div>
      <div style={{ display: "flex", fontSize: 32, marginTop: 24 }}>
        {workshop ? "Free tools and plain-language guides." : "Make life a little easier."}
      </div>
      <div style={{ display: "flex", fontSize: 25, color: "#bdbdbd", marginTop: 32 }}>
        {workshop ? "Live your life the SOR7ED way. · sor7ed.com/workshop" : "Links · Workshop · Your account · sor7ed.com"}
      </div>
    </div>,
    { width: 1200, height: 630, fonts: [{ name: "Anton", data: anton, weight: 400, style: "normal" }, { name: "Jost", data: jost, weight: 400, style: "normal" }] },
  );
}
