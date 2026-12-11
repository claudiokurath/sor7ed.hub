export type WorkshopResource = {
  kind: "tool" | "guide";
  category: string;
  title: string;
  subtitle: string;
  description: string;
  href: string;
  comingSoon?: boolean;
};

// Owner-selected catalogue from PLANET SOR7ED — tool and guide previews.
export const workshopResources: WorkshopResource[] = [
  {
    "kind": "tool",
    "category": "WEALTH",
    "title": "THE ADHD TAX CALCULATOR",
    "subtitle": "",
    "description": "Calculate your hidden ADHD tax across late fees, impulse buys, unused subscriptions, lost items, productivity leaks, and missed income opportunities.",
    "href": "https://www.planetsorted.com/tools/adhd-tax-calculator"
  },
  {
    "kind": "tool",
    "category": "MIND",
    "title": "THE DECISION PARALYSIS SOLVER",
    "subtitle": "",
    "description": "Break decision paralysis with a confidence score, factor breakdown, and practical next-step plan for complex personal or professional choices.",
    "href": "https://www.planetsorted.com/tools/decision-paralysis-solver"
  },
  {
    "kind": "tool",
    "category": "MIND",
    "title": "THE BRAIN DUMP SORTER",
    "subtitle": "",
    "description": "Sort messy notes into tasks, ideas, and emotions, then turn raw brain dumps into a clearer Notion-ready structure.",
    "href": "https://www.planetsorted.com/tools/brain-dump-sorter"
  },
  {
    "kind": "tool",
    "category": "CONNECTION",
    "title": "THE TONE CHECK",
    "subtitle": "",
    "description": "A pause before you hit send. Paste your draft, choose what you want to happen, and get three ways to say it: direct, warm and concise.",
    "href": "https://www.planetsorted.com/tools/tone-check",
    "comingSoon": true
  },
  {
    "kind": "guide",
    "category": "MIND",
    "title": "ADHD ADMIN OVERWHELM",
    "subtitle": "Why paperwork feels impossible",
    "description": "Paperwork feels impossible with ADHD because it hides dozens of tiny decisions inside one “simple” task. Triage first, then take one physical step.",
    "href": "https://www.planetsorted.com/guidebooks/adhd-admin-overwhelm-paperwork"
  },
  {
    "kind": "guide",
    "category": "TECH",
    "title": "ADHD AND PHONE ADDICTION",
    "subtitle": "How to break the scrolling loop",
    "description": "Phones offer constant novelty to an ADHD brain. Learn how to interrupt compulsive scrolling without depending entirely on willpower.",
    "href": "https://www.planetsorted.com/guidebooks/adhd-phone-addiction-scrolling-loop"
  },
  {
    "kind": "guide",
    "category": "MIND",
    "title": "DECISION FATIGUE IS REAL",
    "subtitle": "And you're not difficult",
    "description": "If choosing dinner feels impossible by evening, you may not be indecisive. Your brain may simply be out of decision fuel.",
    "href": "https://www.planetsorted.com/guidebooks/decision-fatigue-brain-quits"
  },
  {
    "kind": "guide",
    "category": "WEALTH",
    "title": "FINANCIAL AVOIDANCE",
    "subtitle": "Why facing money can feel unsafe",
    "description": "If your banking app feels like a jump-scare with a balance, your nervous system may be reading money as danger—not admin.",
    "href": "https://www.planetsorted.com/guidebooks/financial-avoidance-trauma-response"
  },
  {
    "kind": "guide",
    "category": "BODY",
    "title": "FOOD TEXTURE AVERSION",
    "subtitle": "Sensory-safe eating (without the shame)",
    "description": "You can't eat slimy food. Or crunchy food. Or mixed textures. Social meals are torture. Here's how to survive them.",
    "href": "https://www.planetsorted.com/guidebooks/food-texture-aversion-social"
  },
  {
    "kind": "guide",
    "category": "CONNECTION",
    "title": "FORGETTING TO TEXT BACK WITH ADHD",
    "subtitle": "Why it is not a lack of care",
    "description": "Forgetting to reply with ADHD is often an intention-to-action problem, not a lack of care. Smaller replies can protect connection.",
    "href": "https://www.planetsorted.com/guidebooks/adhd-forget-to-text-back"
  },
  {
    "kind": "guide",
    "category": "WEALTH",
    "title": "FORGOTTEN BILLS AND ADHD",
    "subtitle": "How to stop paying the late-fee tax",
    "description": "ADHD can turn ordinary bills into missed payments and late fees. Set up a low-maintenance system that remembers for you.",
    "href": "https://www.planetsorted.com/guidebooks/adhd-forgotten-bills-late-fees"
  },
  {
    "kind": "guide",
    "category": "IMPRESSION",
    "title": "LATE ADHD DIAGNOSIS",
    "subtitle": "Relief, grief and what happens next",
    "description": "A late ADHD diagnosis can feel validating and devastating at once. Here’s why relief, grief and anger can all belong in the same room.",
    "href": "https://www.planetsorted.com/guidebooks/late-adhd-diagnosis-what-next"
  },
  {
    "kind": "guide",
    "category": "CONNECTION",
    "title": "MASKING IN INTIMACY",
    "subtitle": "The cost of being easy",
    "description": "Being “easy” in intimacy can hide masking, resentment and shutdown. Start with pauses, small truths and boundaries before collapse arrives.",
    "href": "https://www.planetsorted.com/guidebooks/masking-in-intimacy-cost"
  },
  {
    "kind": "guide",
    "category": "MIND",
    "title": "MEDICAL TRAUMA",
    "subtitle": "When doctors feel unsafe and how to get care anyway",
    "description": "Medical trauma can make appointments feel unsafe. Notes, scripts, support and a clear follow-up plan can help you get care anyway.",
    "href": "https://www.planetsorted.com/guidebooks/medical-trauma-healthcare-avoidance"
  },
  {
    "kind": "guide",
    "category": "TECH",
    "title": "ORGANISING DIGITAL FILES WITH ADHD",
    "subtitle": "A system that stays usable",
    "description": "Lost downloads, duplicate files and chaotic folders are common with ADHD. Build a simple filing system that stays usable.",
    "href": "https://www.planetsorted.com/guidebooks/organise-digital-files-adhd"
  },
  {
    "kind": "guide",
    "category": "IMPRESSION",
    "title": "PEOPLE-PLEASING IS NOT KINDNESS",
    "subtitle": "It's fear",
    "description": "If your yes leaves resentment behind, it may not be kindness. It may be fear wearing a very helpful outfit.",
    "href": "https://www.planetsorted.com/guidebooks/people-pleasing-fear-not-kindness"
  },
  {
    "kind": "guide",
    "category": "GROWTH",
    "title": "RELAPSE AFTER PROGRESS",
    "subtitle": "The spiral, the shame, and how to get back on",
    "description": "You were doing so well. Then you relapsed. Now the shame is worse than the addiction. Here's how to get back on without starting over.",
    "href": "https://www.planetsorted.com/guidebooks/relapse-recovery-spiral"
  },
  {
    "kind": "guide",
    "category": "BODY",
    "title": "STIMULANT REBOUND",
    "subtitle": "The crash nobody prepares you for (and how to soften it)",
    "description": "4pm hits. Your meds wear off. You feel worse than before you took them. This is rebound—and it's normal.",
    "href": "https://www.planetsorted.com/guidebooks/stimulant-rebound-crash"
  },
  {
    "kind": "guide",
    "category": "MIND",
    "title": "SUCCESS AS A TRIGGER",
    "subtitle": "Why progress can feel unsafe",
    "description": "Why things get worse right after wins (visibility, expectations, identity threat), and how to build capacity buffers before scaling.",
    "href": "https://www.planetsorted.com/guidebooks/success-as-trigger"
  },
  {
    "kind": "guide",
    "category": "GROWTH",
    "title": "WHEN THERAPY MAKES YOU FEEL WORSE",
    "subtitle": "Healing vs harm (how to tell)",
    "description": "How unmasking, grief, and nervous system activation can look like “regression,” and how to tell harm from healing.",
    "href": "https://www.planetsorted.com/guidebooks/therapy-makes-you-worse-temporarily"
  }
];
