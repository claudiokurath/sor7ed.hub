// Stage 1 review facts; not a content CMS.
export const stage1Conflicts = [
  {
    "path": "planet/app/category/[slug]/page.tsx",
    "hub": "Existing category header and ContentCard grid.",
    "incoming": "S7Cover and new PreviewCard category grids.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/app/cookies/page.tsx",
    "hub": "14 December policy with optional analytics consent and withdrawal.",
    "incoming": "August policy framed with Guide parts; says only necessary cookies.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/app/globals.css",
    "hub": "Current logo dimensions, existing global styles and branding.",
    "incoming": "New logo dimensions/background treatment and high-contrast global styles.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/app/install/page.tsx",
    "hub": "Current install instructions, Guides wording and standalone page.",
    "incoming": "Shared Guide frame/action card; older Guidebooks wording.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/app/manifest.ts",
    "hub": "Toolbox and Guides shortcut labels.",
    "incoming": "Tools and Guidebooks shortcut labels.",
    "status": "Naming rule applied: Tools / Guides; remaining behavior kept."
  },
  {
    "path": "planet/app/privacy/page.tsx",
    "hub": "14 December policy including optional website analytics disclosure.",
    "incoming": "August policy on the new frame, with different data-sharing claims.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/components/BiometricStateApp.tsx",
    "hub": "Keeps the saved-history error state rather than pretending history is empty.",
    "incoming": "White high-contrast styling, but omits that error-state branch.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/components/BrainDumpSorterApp.tsx",
    "hub": "Keeps the saved-history failure message.",
    "incoming": "White high-contrast styling, but omits that error-state branch.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/components/CatalogBrowser.tsx",
    "hub": "Current ContentCard grid with synced cover images and copy fallback.",
    "incoming": "New PreviewCard grid and motion component.",
    "status": "Owner approved supplied Workshop design for preview; current publication, filters and error handling retained."
  },
  {
    "path": "planet/components/CollectionCatalog.tsx",
    "hub": "Current collection headings and existing catalogue presentation.",
    "incoming": "New S7 heading treatment and shared-frame catalogue.",
    "status": "Owner approved supplied Workshop design for preview; current publication, filters and error handling retained."
  },
  {
    "path": "planet/components/DecisionParalysisApp.tsx",
    "hub": "Keeps the saved-journal failure message.",
    "incoming": "White high-contrast styling, but omits that error-state branch.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/components/FinancialAutopilotApp.tsx",
    "hub": "Keeps the saved-plan history failure message.",
    "incoming": "White high-contrast styling, but omits that error-state branch.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/components/GammaCollectionPage.tsx",
    "hub": "Current authored collection introduction and existing catalogue shell.",
    "incoming": "Wide S7Page with cover, summary and new preview cards.",
    "status": "Owner approved supplied Workshop design for preview; current publication, filters and error handling retained."
  },
  {
    "path": "planet/components/SmartNav.tsx",
    "hub": "Current navigation implementation, with Toolbox label.",
    "incoming": "Same overlapping entry renamed Tools.",
    "status": "Naming rule applied: Tools / Guides; remaining behavior kept."
  },
  {
    "path": "planet/components/TaskBreakdownWizardClient.tsx",
    "hub": "Keeps the copy-error alert before the tool heading.",
    "incoming": "Adds the data-s7-hero marker to the heading, omitting the alert in that hunk.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/components/WeeklyWinsApp.tsx",
    "hub": "Keeps the saved-history failure message.",
    "incoming": "White high-contrast styling, but omits that error-state branch.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/docs/planet-sorted-master.md",
    "hub": "Existing hub-integrated product history and preview decisions.",
    "incoming": "New native Guide/shared-template design history.",
    "status": "Current hub file retained; owner decision pending."
  },
  {
    "path": "planet/lib/seo.ts",
    "hub": "Existing structured-data breadcrumbs call Tools Toolbox.",
    "incoming": "Breadcrumb label becomes Tools.",
    "status": "Naming rule applied: Tools / Guides; remaining behavior kept."
  }
] as const;
