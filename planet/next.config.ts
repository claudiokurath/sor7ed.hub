import type { NextConfig } from "next";

// Who may frame /embed/*. Restricted rather than open: the tools can write to
// Supabase as a signed-in member, so arbitrary framing would invite
// clickjacking. Add a domain here if the Gamma is published to a custom one.
const EMBED_FRAME_ANCESTORS = [
  "'self'",
  "https://www.sor7ed.com",
  "https://gamma.app",
  "https://*.gamma.app",
  "https://gamma.site",
  "https://*.gamma.site",
].join(" ");

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "no-referrer" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  // Required by Dockerfile multi-stage standalone runner
  output: "standalone",
  // A separate asset namespace lets the content app share sor7ed.com safely.
  // Renamed from /planet-static, which some CDN regions had cached as missing.
  assetPrefix: "/content-assets",
  outputFileTracingIncludes: {
    "/api/og/scribble-v2": ["./public/images/sor7ed-logo-white.png"],
    "/api/protocols/[slug]": ["./private/protocols/*.enc"],
    "/protocols/[slug]": ["./private/protocols/*.enc"],
  },
  images: {
    path: "/content-assets/_next/image",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "wyxvbzbqbznqjftbgcxc.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  // Keep messaging and the authenticated member CRM job on the credentialed gateway.
  async rewrites() {
    // Pages opened before the asset rename still load their remaining chunks.
    const oldAssets = [{ source: "/planet-static/_next/:path+", destination: "/_next/:path+" }];
    return {
      beforeFiles: process.env.VERCEL_ENV === "production" && process.env.SOR7ED_WHATSAPP_GATEWAY !== "1" ? [
        { source: "/api/whatsapp/webhook", destination: "https://planetsorted.vercel.app/api/whatsapp/webhook" },
        { source: "/api/button/whatsapp", destination: "https://planetsorted.vercel.app/api/button/whatsapp" },
        { source: "/api/cron/sync-crm", destination: "https://planetsorted.vercel.app/api/cron/sync-crm" },
      ] : [],
      afterFiles: oldAssets,
      fallback: [],
    };
  },
  async redirects() { return [{source:'/intelligence/:path*',destination:'https://www.sor7ed.com/guidebooks/:path*',permanent:true}] },
  async headers() {
    // X-Frame-Options has no "allow this origin" form and takes precedence in
    // browsers that support it, so /embed/* must not receive it at all. Those
    // routes are excluded from the blanket rule and given frame-ancestors
    // instead, which is the CSP equivalent that can name an allowed embedder.
    // Everything else on the site — including the gated standalone pages —
    // keeps X-Frame-Options: DENY.
    return [
      // Let crawlers see explicit noindex responses for utility/auth pages.
      ...['/signup', '/login', '/connect', '/dashboard/:path*', '/admin/:path*', '/auth/:path*', '/embed/:path*', '/protocols/:path*', '/r/:path*', '/go/:path*', '/start', '/style-preview/:path*'].map(source => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      })),
      ...['/protocols/:path*', '/tools/:slug/use', '/embed/:path*'].map(source => ({
        source, headers: [
          { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      })),
      {
        source: "/((?!embed/).*)",
        headers: securityHeaders,
      },
      {
        source: "/embed/:path*",
        headers: [
          ...securityHeaders.filter((h) => h.key !== "X-Frame-Options"),
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors ${EMBED_FRAME_ANCESTORS};`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
