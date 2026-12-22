import type { NextConfig } from "next";
// Next config is loaded before application TypeScript; keep this exact branch gate in sync.
const isDesignPreview = () => process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "design/supplied-guide-reference";

// The content app owns these routes and has a separate Next.js asset namespace.
const CONTENT_ORIGIN = 'https://planet-mauve-sigma.vercel.app';
const contentPaths = [
  '/guidebooks/:path*', '/tools/:path*', '/protocols/:path*', '/category/:path*',
  '/intelligence/:path*', '/r/:path*', '/go/:path*', '/embed/:path*',
  '/brain-type', '/hidden-strength', '/hidden-strength-test', '/self-perception-gap',
  '/procrastination-animal', '/adhd-money-reset', '/quizzes-and-tools', '/tone-check',
  '/start', '/membership', '/signup', '/login', '/connect',
  '/privacy', '/terms', '/cookies', '/contact', '/faq', '/sounds', '/install',
  '/auth/whatsapp-confirm', '/auth/callback', '/auth/confirm',
  '/brain-dump-sorter', '/financial-autopilot', '/decision-paralysis-solver',
  '/biometric-state-tracker', '/adhd-tax-calculator', '/weekly-wins-generator',
  '/task-breakdown-wizard',
];
// Let the content app's own headers govern its responses (including /embed).
const contentRoots = [...new Set(contentPaths.map(path => path.split('/')[1])), 'planet-static'];
const hubHeaderPath = `/((?!(?:${contentRoots.join('|')})(?:/|$)).*)`;

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingIncludes: {
    '/links-preview.png': ['./public/static/sor7ed-icon.png', './public/static/sor7ed-logo-white.png', './public/fonts/Anton-Regular.ttf'],
    '/whatsapp-card-v2.png': ['./public/static/sor7ed-logo-white.png'],
    '/whatsapp-thumbnail-v3.png': ['./public/static/sor7ed-icon.png'],
    '/opengraph-image': ['./public/static/sor7ed-logo-white.png', './public/fonts/Anton-Regular.ttf', './public/fonts/Jost-Latin.ttf'],
    '/workshop/opengraph-image': ['./public/static/sor7ed-logo-white.png', './public/fonts/Anton-Regular.ttf', './public/fonts/Jost-Latin.ttf'],
  },
  async redirects() {
    return [
      { source: "/links", destination: "/keepit", permanent: true },
      // A store listing included a trailing full stop; keep that issued URL usable.
      { source: "/privacy-policy.", destination: "/privacy-policy", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        ...contentPaths.map(source => ({ source, destination: `${CONTENT_ORIGIN}${source}` })),
        ...['/planet-static/:path*', '/api/tools/:path*', '/api/og/:path*', '/api/image-proxy', '/api/content/:path*', '/api/protocols/:path*'].map(source => ({ source, destination: `${CONTENT_ORIGIN}${source}` })),
      ],
      afterFiles: [],
      // Hub assets win where paths overlap; older content assets remain usable.
      fallback: ['/images/:path*', '/workshop-design/:path*', '/app-icons/:path*', '/fonts/:path*', '/design-system/:path*', '/downloads/:path*'].map(source => ({ source, destination: `${CONTENT_ORIGIN}${source}` })),
    };
  },
  async headers() {
    const api = new URL(process.env["NEXT_PUBLIC_API_BASE_URL"] ?? 'https://api.sor7ed.com').origin;
    const csp = ["default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'", isDesignPreview() ? "frame-src 'self' https://www.planetsorted.com" : "frame-src https://www.planetsorted.com",
      "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV !== 'production' ? " 'unsafe-eval'" : ''),
      "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https:", "font-src 'self'", `connect-src 'self' ${api}`, "form-action 'self'",
      ...(process.env.NODE_ENV === 'production' ? ['upgrade-insecure-requests'] : [])].join('; ');
    return [
      { source: hubHeaderPath, headers: [
        { key: 'Content-Security-Policy', value: csp }, { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ] },
      // Owner-only reference documents may be framed by this preview, never production.
      ...(isDesignPreview() ? [{source:'/design-reference/:path*',headers:[
        {key:'X-Frame-Options',value:'SAMEORIGIN'},
        {key:'Content-Security-Policy',value:"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"},
        {key:'X-Robots-Tag',value:'noindex, nofollow'},
      ]}] : []),
      { source: '/fonts/:path*', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] },
      { source: '/widget-font.css', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] },
      // The widget draws its tangle as a CSS mask, which publisher pages fetch in CORS mode.
      { source: '/static/tangle.png', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] },
      ...['/review','/resource','/account/:path*','/dashboard/:path*','/signin','/save/:path*','/s/:path*'].map(source=>({source,headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]})),
    ];
  },
  // The widget remains a public script; its save flow opens a top-level popup.
};

export default nextConfig;
