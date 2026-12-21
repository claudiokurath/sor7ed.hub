import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://www.sor7ed.com" },
    { url: "https://www.sor7ed.com/keepit" },
    { url: "https://www.sor7ed.com/workshop" },
    { url: "https://www.sor7ed.com/button/make" },
    { url: "https://www.sor7ed.com/about" },
    { url: "https://www.sor7ed.com/privacy-policy" },
    { url: "https://www.sor7ed.com/button-terms" },
  ];
}
