/**
 * English UI copy, and the shape every other language has to match.
 *
 * Only interface text lives here. Fix content (titles, error messages, root
 * causes) and plan details come from the data layer in `src/lib/data.ts`.
 */
export const en = {
  meta: {
    title: "FlowAnyway: verified fixes for AI coding agents",
    description:
      "Verified fixes for AI coding agents. Cross-verified by multi-stage AI and the TypeScript compiler, with credits restored if a fix fails.",
    fixes: "Verified fixes",
    pricing: "Pricing",
    docs: "Docs / MCP",
    dashboard: "Dashboard",
    login: "Sign in",
    billingSuccess: "Payment complete",
    billingCancel: "Payment canceled",
    fixNotFound: "Fix not found",
  },

  common: {
    skipToContent: "Skip to content",
    archiveNotice:
      "Portfolio demo — closed after launch upon finding a core flaw in the idea.",
    archiveLinkLabel: "Read retrospective ↗",
    signIn: "Sign in with GitHub",
    signOut: "Sign out",
    home: (name: string) => `${name} home`,
    copy: "Copy",
    copied: "Copied to clipboard",
    clearSearch: "Clear search",
    language: "Language",
  },

  nav: {
    fixes: "Fixes",
    pricing: "Pricing",
    docs: "Docs / MCP",
    dashboard: "Dashboard",
    mainLabel: "Main",
    footerLabel: "Footer",
    mobileLabel: "Mobile",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },

  /** Section shortcuts beside the landing page. */
  sections: {
    label: "On this page",
    overview: "Overview",
  },

  footer: {
    tagline: "Verified fixes for AI coding agents. Keep your flow, anyway.",
    legalLabel: "Legal and contact",
  },

  login: {
    title: "Sign in to FlowAnyway",
    points: [
      "Start with your GitHub account",
      "5 free unlocks",
      "No card required",
    ],
    cta: "Continue with GitHub",
    /** "By continuing you agree to the [Terms] and the [Privacy Policy]." */
    legalBefore: "By continuing you agree to the ",
    legalBetween: " and the ",
    legalAfter: ".",
  },

  billing: {
    success: {
      title: "Payment complete",
      body: "Your credits have been added to your balance. Your agent can use them right away.",
      note: "It can take a moment for the new balance to show up.",
      cta: "Go to dashboard",
    },
    cancel: {
      title: "Payment canceled",
      body: "You have not been charged. You can pick a pack again whenever you are ready.",
      retry: "Back to pricing",
      dashboard: "Go to dashboard",
    },
  },

  error: {
    title: "Something went wrong",
    body: "The problem is on our side. Try again in a moment.",
    retry: "Try again",
    home: "Back to home",
    contact: "If it keeps happening, write to",
  },

  legal: {
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    refund: "Refund Policy",
    pending: "This page is being prepared.",
    contact: "Questions in the meantime:",
  },

  hero: {
    eyebrow: (count: number) =>
      `Public Beta · Free · ${count} verified fixes via MCP`,
    /** Rendered as one heading; `highlight` is dimmed. */
    title: {
      before: "Fix known bugs in 1 turn, ",
      highlight: "not $5 of retries.",
      after: "",
    },
    body: "Verified fixes for your coding agent via MCP, cross-checked by multi-stage AI and tsc.",
    cta: "Start Free",
    brandLine: "Bug hit? Keep your coding flow, anyway.",
    copyInstall: "Copy install command",
  },

  heroSearch: {
    label: "Paste an error message to find a verified fix",
    placeholder: "Paste your error message",
    listLabel: "Matching fixes",
    summary: (count: number) =>
      count === 1
        ? "1 verified fix, free to preview"
        : `${count} verified fixes, free to preview`,
    showInList: "Show in list",
    noMatch:
      "No verified fix for that yet. Try a shorter part of the error message.",
    found: (count: number) =>
      `${count} ${count === 1 ? "fix" : "fixes"} found`,
    tryLabel: "Try",
  },

  /** The hero's story panel: one error, two outcomes. */
  story: {
    cardLabel: "Example: one error, two outcomes",
    scenarioLabel: "Example error",
    example: "Live case",
    replay: "Replay",
    hit: "Error hit",
    forkLabel: "Same error · Two agent paths",
    without: {
      title: "Without FlowAnyway",
      badge: "Quota drained",
      attempt: (n: number) => `Attempt ${n}`,
      same: "hallucinated fix",
      costLabel: "Burned in retries",
    },
    with: {
      title: "With FlowAnyway MCP",
      find: "MCP free search",
      findDetail: (score: number, tsCompiled: boolean) =>
        `Verified ${score}/100${tsCompiled ? " · tsc ✓" : ""}`,
      apply: "Applies it and passes",
      costLabel: "Unlocked fix",
    },
    note: "Amounts are estimates",
    preview: "Inspect free preview",
  },

  fixes: {
    title: "Verified fixes, free to preview",
    description:
      "Search by error message. Free to search and unlock during Public Beta.\nSign in with GitHub to connect your coding agent via MCP.",
    betaFreeTag: "Free Beta",
    searchLabel: "Search fixes by error message",
    placeholder: "Paste an error message",
    filterLabel: "Filter by framework",
    filterAll: "All",
    count: (count: number) => `${count} ${count === 1 ? "fix" : "fixes"}`,
    emptyTitle: "No verified fix for that yet",
    emptyBody:
      "Try a shorter part of the error message or a different framework.",
    clear: "Clear filters",
    viewAll: (count: number) => `View all ${count} fixes`,
    saves: (amount: string) => `Saves ~${amount}`,
    scoreTitle: "Multi-stage audit score",
    scoreLabel: "Audit score",
  },

  how: {
    title: "How it works",
    more: "Setup guide",
    description:
      "Add the MCP server once. After that your agent handles the whole loop on its own.",
    steps: [
      {
        title: "AI hits error & searches free preview",
        body: "Your agent sends the error message through MCP and gets matching fixes with their audit scores.\nSearching costs nothing.",
      },
      {
        title: "Auto-unlocks verified diff ($0 in Beta)",
        body: "If a fix matches, the agent unlocks the diff and applies it.\nYou keep coding instead of reading stack traces.",
      },
      {
        title: "Report outcome to improve accuracy",
        body: "A fix that clears the error saves debugging loops.\nReporting worked: true or false helps us remove stale patches and keep quality high.",
      },
    ],
    visual: {
      freePreview: "free preview",
      oneMatch: "1 match",
      verifiedDiff: "verified diff",
      worked: "Worked",
      saved: "saved $4+",
      failed: "Failed",
      refund: "credit restored",
    },
  },

  pricing: {
    title: "Pricing",
    description:
      "FlowAnyway is 100% free during Public Beta.\nSign in with GitHub to get an API key with no credit card required.",
    betaBadge: "Public Beta · Free",
    betaBannerTitle: "Public Beta is 100% free ($0 per unlock)",
    betaBannerBody:
      "Paid credit packs are paused while we collect real-world usage and benchmark accuracy.\nSign in with GitHub to connect your coding agent immediately with no card required.",
    comingSoon: "Available after Beta",
    more: "Pricing details",
    plansLabel: "Plans",
    billingTitle: "How billing works",
    billing: [
      {
        title: "Search and preview are free",
        body: "Your agent can search by error message and read the error, the root cause and the audit score at no cost.",
      },
      {
        title: "You pay per unlock",
        body: "Each fix shows its price before it is unlocked.\nCredits come from the packs above.",
      },
      {
        title: "Credits restored on failed fixes",
        body: "If an unlocked fix fails to clear the error, its credit is restored to your balance under fair-use verification.",
      },
    ],
    /** Shown after a paid price. Packs are bought once, not billed monthly. */
    paidUnit: "one-time",
    /** True of every plan; listed on each card under the plan's own lines. */
    included: ["Free search and preview", "Credit restored if a fix fails"],
    faqTitle: "Questions",
    faq: [
      {
        q: "Is this a subscription?",
        a: "No. Each pack is a one-time payment that adds credits to your balance.",
      },
      {
        q: "What is free?",
        a: "Searching by error message and reading the preview: the error, the root cause and the audit score.\nNew eligible accounts also start with 5 free unlocks and need no card.",
      },
      {
        q: "What happens if a fix doesn't work?",
        a: "If an unlocked fix fails to resolve the error, your agent reports the remaining error and the credit is restored to your balance under fair-use checks.",
      },
      {
        q: "Why do I need an API key?",
        a: "Your coding agent calls FlowAnyway from your machine, not from this website.\nThe key tells us which account the request belongs to, so unlocks are taken from your balance.",
      },
      {
        q: "Which coding agents does it work with?",
        a: "Any agent that supports MCP.\nThe docs include ready-made config for Claude Code, Cursor and Antigravity.",
      },
    ],
    startFree: "Start free",
    recommended: "Recommended",
    get: (plan: string) => `Get ${plan}`,
  },

  docs: {
    title: "Docs / MCP",
    lead: "Connect FlowAnyway to your coding agent in three steps.\nAfter that the agent handles known errors on its own.",
    introTitle: "What is FlowAnyway?",
    introBody:
      "AI coding agents often burn your token quota repeating trial-and-error guesses on framework and API bugs.\nFlowAnyway connects via MCP so your agent checks a multi-stage verified, compiler-tested fix cache first and resolves known errors in a single turn.",
    setupTitle: "Setup",
    /** Rendered in this order; step 1 gets the dashboard button, step 2 the config. */
    steps: [
      {
        title: "Get your API key",
        body: "Sign in with GitHub and copy the key from your dashboard.\nAll unlocks are free ($0) during Public Beta with no card required.",
      },
      {
        title: "Add the MCP server",
        body: "The server starts with the command below.\nPaste the config into your client's config file and replace the key.",
      },
      {
        title: "Keep coding",
        body: "No extra prompts needed.\nWhen your agent hits an error, it looks for a verified fix before spending tokens on debugging.",
      },
    ],
    openDashboard: "Open dashboard",
    agentTitle: "What your agent does",
    agentLead:
      "Three things happen through MCP.\nAll three are free ($0) during Public Beta.",
    actions: [
      {
        name: "Search",
        cost: "Free",
        body: "Sends the error message and gets the matching fixes back: the error, diagnostic scope, audit score and availability.",
      },
      {
        name: "Unlock",
        cost: "Free in Beta",
        body: "Receives the verified diff and applies it to your code.\nUnlocks cost $0 during Public Beta.",
      },
      {
        name: "Credit Restore",
        cost: "Fair-use",
        body: "If the fix doesn't clear the error, your agent reports the failure and the credit goes back to your balance.",
      },
    ],
    pricingLink: "See pricing",
  },

  fix: {
    breadcrumbLabel: "Breadcrumb",
    verifiedScore: (score: number) => `Verified ${score}/100`,
    tsCompiled: "TS Compiled",
    errorMessage: "Error message",
    copyError: "Copy error message",
    rootCause: "Root cause",
    diffTitle: "Verified diff (MCP-only payload)",
    files: (count: number) => `${count} ${count === 1 ? "file" : "files"}`,
    locked: "Agent-only",
    lockedNote:
      "Verified patch payloads are delivered directly to your AI coding agent via MCP or HTTP API.",
    unlockTitle: "Apply Fix via MCP",
    priceLine: (price: string) => `${price} · Free with 5-unlock trial`,
    betaFreeLine: "$0 · Free during Public Beta (no card required)",
    includes: (score: number) => [
      `Multi-stage verified patch (${score}/100)`,
      "TypeScript compiler syntax-verified",
      "Delivered directly to your agent via MCP",
    ],
    unlockCta: () => "Start Free",
    mcpOnlyNote:
      "Patches are never shown on the web.\nYour coding agent unlocks and applies them directly via MCP.",
    refund: "Credit restored to your balance if a fix fails.",
    saves: (amount: string) => `Saves ~${amount} in tokens & quota`,
    loading: "Loading fix",
  },

  dashboard: {
    title: "Dashboard",
    loading: "Loading dashboard",
    sections: { balance: "Balance", connect: "Connect your agent" },
    connectCollapsedSummary: "MCP connected · Manage API key & client config",
    trialSummaryTitle: (fixes: number, saved: string) =>
      `Starter credits complete: ${fixes} ${fixes === 1 ? "fix" : "fixes"} resolved, ~${saved} in AI quota saved.`,
    trialSummaryBody: (duration: string) =>
      `You also saved ~${duration} of debugging loops. Top up a one-time credit pack below to keep saving your AI quota.`,
    stats: {
      credits: "Credits left",
      creditsDetail: (plan: string, unlocks: number) =>
        `${plan} · ${unlocks} Unlocks left`,
      saved: "Saved so far",
      savedDetail: (duration: string) => `and ~${duration} of debugging`,
      success: "Fix success rate",
      successDetail: (count: number) => `Last ${count} unlocks`,
    },
    apiKey: {
      title: "API key",
      body: "Your agent uses this key to unlock fixes through MCP.",
      copy: "Copy API key",
      fresh:
        "Copy the API key and save it somewhere safe. You won't be able to see it again.",
      generate: "Generate New Key",
    },
    mcp: {
      title: "MCP config",
      body: "Copy the config below. Your newly generated API key is injected automatically.",
      guide: "Setup guide",
      clientLabel: "MCP client",
      copy: (client: string) => `Copy MCP config for ${client}`,
      ruleLabel: "optional 3-line agent rule",
      copyRule: "Copy 3-line agent rule",
    },
    topUp: {
      title: "Top up credits",
      badge: "One-time · No subscription",
      popular: "Popular",
      body: "Credits are restored to your balance if a fix fails.",
      afterBalance: (current: string, next: string) =>
        `Balance after top-up: ${current} -> ${next}`,
      cta: (price: string) => `Add ${price} Credits`,
      option: (price: string, plan: string, headline: string) =>
        `Select ${price} (${plan}, ${headline})`,
      checkout: "Checkout by Polar",
      betaBalanceValue: "Free Beta",
      betaBalanceDetail: "Unlimited beta unlocks · No card required",
      betaPausedTitle: "Billing",
      betaPausedBadge: "Paused in Public Beta",
      betaPausedBody:
        "All verified patches are 100% free ($0) while FlowAnyway is in Public Beta.\nCredit pack billing will open after beta benchmarks and validation finish.",
    },
  },

  usage: {
    title: "Usage history",
    body: "Top-ups, unlocks and refunds, newest first.",
    columns: { date: "Date", item: "Item", amount: "Amount", status: "Status" },
    kinds: { topup: "Top-up", unlock: "Unlock", refund: "Refund" },
    statuses: { completed: "Completed", fixed: "Fixed", refunded: "Refunded" },
    empty: "No activity yet",
  },

  notFound: {
    title: "This page doesn't exist",
    body: "The fix may have been renamed or removed. Search the verified fixes to find it again.",
    cta: "Browse fixes",
  },
};

export type Dictionary = typeof en;
