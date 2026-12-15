import "./brand.css";
import { isDesignPreview } from "../lib/design-preview";
import { DesignPreviewNotice } from "./_brand/DesignPreviewNotice";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.sor7ed.com"),
  title: "SOR7ED BUTTON",
  description: "Save it. Get it on WhatsApp.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body style={{ margin: 0, fontFamily: "system-ui, -apple-system, sans-serif", color: "#111", background: "#fff" }}>
        {isDesignPreview() ? <DesignPreviewNotice /> : null}
        {children}
        {!isDesignPreview() ? <Analytics /> : null}
      </body>
    </html>
  );
}
