import type { ChangelogEntry } from "@/lib/changelog";

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    id: "2026-11-12-onboarding-steps",
    date: "November 12, 2026",
    isoDate: "2026-11-12",
    title: "The Guided Setup Shows Its Steps",
    summary:
      "The first-run setup now tells you where you are: a rail with the eight steps, the current one highlighted and the finished ones ticked, each screen inside a card, and the same background motif and 3D buttons as the rest of AgentCloud.",
    tags: ["Improved"],
    changes: [
      {
        text: "A step rail above the questions shows all eight steps: the current one is highlighted, the ones you have already answered are ticked.",
        tag: "Improved",
      },
      {
        text: "Each question now sits in a card, with the logo's node constellation and the brand glow behind it, so the setup looks like the rest of the product.",
        tag: "Improved",
      },
      {
        text: "The Next button and the final call to action carry the same 3D construction as the buttons on the home page.",
        tag: "Improved",
      },
      {
        text: "On small screens the rail keeps only the numbers and the name of the step you are on.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-12-session-header-spoofing",
    date: "November 12, 2026",
    isoDate: "2026-11-12",
    title: "Internal Session Header Can No Longer Be Forged",
    summary:
      "The internal header the proxy uses to hand the signed-in user to pages and API routes is now stripped from every incoming request before the proxy writes its own value, so a hand-crafted request can no longer pass itself off as another user.",
    tags: ["Security"],
    changes: [
      {
        text: "Requests that arrive with the internal session header set by hand are ignored: the proxy deletes it and writes only the user it resolved from the session cookie.",
        tag: "Security",
      },
    ],
  },
  {
    id: "2026-11-12-3d-buttons-and-try-box",
    date: "November 12, 2026",
    isoDate: "2026-11-12",
    title: "The 3D Look Reaches the Buttons",
    summary:
      "The solid buttons now carry the same construction as the azure badge - lit top edge, extruded side, contact shadow - and the try-agent panel at the bottom of the home page uses the hero's composer, in the same glass box, in both the light and the dark theme.",
    tags: ["Improved"],
    changes: [
      {
        text: "The header button and the other solid buttons on the landing are now 3D: they step up on hover and press down on click.",
        tag: "Improved",
      },
      {
        text: "The composer in the try-agent panel is the hero's box, piece by piece: the same glass panel, the same field, the same send button and the same attachments.",
        tag: "Improved",
      },
      {
        text: "The panel's blue sky deepens in the dark theme and keeps the text above the AA contrast in both themes.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-11-11-try-agent-section",
    date: "November 11, 2026",
    isoDate: "2026-11-11",
    title: "A Second Way to Try the Agent, Just Before the Footer",
    summary:
      "The home page ends with a rounded azure panel and a working composer: write a request and the agent answers in streaming, exactly like the box in the hero, with the sign-in prompt when you are not logged in.",
    tags: ["New"],
    changes: [
      {
        text: "A new panel before the footer holds a second composer that works like the hero one: Enter or the arrow sends the request and the answer arrives in streaming.",
        tag: "New",
      },
      {
        text: "The panel is the brand sky with the logo's node constellation behind it, and a line of copy above the box says what happens when you write.",
        tag: "New",
      },
      {
        text: "Guests are asked to sign in when they send, and the daily free message limit still applies.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-11-features-bento",
    date: "November 11, 2026",
    isoDate: "2026-11-11",
    title: "The Features Section Shows the Product, Not Icons",
    summary:
      "The features block on the home page is now a bento grid: one large card with the real agent catalogue, then four smaller cards that each show the feature in action - the connected tool logos, a conversation with its actions, a report table and the schedule of an autonomous agent.",
    tags: ["Improved"],
    changes: [
      {
        text: "The agent catalogue preview lists three real agents with their price, taken from the same data as the marketplace.",
        tag: "New",
      },
      {
        text: "The integrations preview shows the real logos of the connected tools; the chat preview shows a conversation and the actions it triggers; the dashboard preview shows a report table; the autonomous agents preview shows the scheduled hours.",
        tag: "New",
      },
      {
        text: "The card layout is now a bento grid: one large card on the left and four smaller cards with a different composition each, instead of five identical cards.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-10-background-decor",
    date: "November 10, 2026",
    isoDate: "2026-11-10",
    title: "The Landing Page Gets the Logo Motif in the Background",
    summary:
      "Every section of the landing now carries the same node-and-line motif as the logo, as a background layer that never sits on top of text or buttons: a circuit converging on the prompt box in the hero, a dashed path between the four steps, a cloud silhouette behind the agent cards, a concentric orbit diagram in integrations and a dark night-blue band for the final call to action.",
    tags: ["Improved"],
    changes: [
      {
        text: "The hero has a soft azure glow, a faded dot grid, six glass chips drifting at the sides and circuit lines that converge exactly on the prompt box.",
        tag: "New",
      },
      {
        text: "How it works links its four steps with a dashed circuit: each node lights up as you scroll past it.",
        tag: "New",
      },
      {
        text: "Marketplace shows the outline of the logo cloud behind the card row, and every card has a soft light that follows the cursor on hover.",
        tag: "New",
      },
      {
        text: "Features sits on an alternate surface, integrations show tool logos orbiting the AgentCloud mark, and pricing marks the most-chosen plan with a gradient border and a glow.",
        tag: "New",
      },
      {
        text: "The final call to action is a dark night-blue band in both themes, with a cyan light beam and a node constellation.",
        tag: "New",
      },
      {
        text: "Decorations pause when their section is off screen, stay still with reduced motion enabled, and are simplified or hidden on small screens.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-10-badge-3d-material",
    date: "November 10, 2026",
    isoDate: "2026-11-10",
    title: "One 3D Look for the Badge and the Chat Inputs",
    summary:
      "The azure badge in the page titles now has a clean solid edge instead of a stair-stepped one, and the home page and chat inputs are built from the same material, so all three read as the same solid object.",
    tags: ["Fixed", "Improved"],
    changes: [
      {
        text: "The title badge's bottom edge is one clean solid side instead of six stacked one-pixel steps, which used to look jagged along the rounded corners.",
        tag: "Fixed",
      },
      {
        text: "The home page input and the chat input now share the badge's construction — a lit top edge, an extruded side and a contact shadow — while keeping their own colour.",
        tag: "Improved",
      },
      {
        text: "The sign-in page title uses the same three-dimensional badge as the home page.",
        tag: "Improved",
      },
      {
        text: "On mobile, the chat input field carries the same three-dimensional treatment and lights up when you start typing.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-10-referral-invites-fixed",
    date: "November 10, 2026",
    isoDate: "2026-11-10",
    title: "Referral Invites Actually Reach Friends",
    summary:
      "Two silent production bugs in the referral freemium are fixed: the database trigger that confirms an invite now reads every profile (security definer), so the 3 bonus messages are really credited, and the paywall banner's Copy link button is finally reachable — it stays visible after the subscription modal closes, closes with Escape, and falls back to the classic copy when the clipboard API is refused.",
    tags: ["Fixed"],
    changes: [
      {
        text: "The referral normalization trigger now runs as security definer with search_path = public, so it finds the referrer's code even though row-level security hides other profiles.",
        tag: "Fixed",
      },
      {
        text: "The paywall banner shows whenever the free limit is reached, not only while the subscription modal is open: closing the modal no longer makes the invite block disappear.",
        tag: "Fixed",
      },
      {
        text: "Copy link in the invite banner is reachable again: the modal closes with Escape, the banner survives it, and a fallback copy runs when writeText is refused.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-11-09-ten-languages",
    date: "November 9, 2026",
    isoDate: "2026-11-09",
    title: "Ten New Languages Across the Platform",
    summary:
      "AgentCloud now works in Chinese, Japanese, Russian, Finnish, Romanian, Hungarian, Arabic, Slovak, Polish and Greek. The language menu, detection, dates and the main interface follow your choice, and Arabic uses right-to-left layout.",
    tags: ["New", "Improved"],
    changes: [
      {
        text: "The language selector lists 15 languages and switches the interface, with your choice saved across visits.",
        tag: "New",
      },
      {
        text: "Language detection, localized dates and the main navigation, sign-in and account text are available in the new languages; longer content falls back to English where a translation is not ready yet.",
        tag: "Improved",
      },
      {
        text: "Arabic pages render right to left, with the page direction set automatically.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-09-footer-language-menu",
    date: "November 9, 2026",
    isoDate: "2026-11-09",
    title: "The Footer Language Menu Says Its Name",
    summary:
      "The footer's language control now reads the current language in full, followed by an arrow, and opens the list of languages. The pill-shaped selector is gone.",
    tags: ["Improved"],
    changes: [
      {
        text: "The footer shows the current language by name — Italiano, English, Español — with an arrow that opens the language list.",
        tag: "Improved",
      },
      {
        text: "The list gives every language in full, marks the active one, and closes with Escape, a click outside or a choice.",
        tag: "Improved",
      },
      {
        text: "The bordered pill is gone: the control uses the same plain text style as the footer around it.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-09-hero-badge-depth",
    date: "November 9, 2026",
    isoDate: "2026-11-09",
    title: "The Hero Badge Gains Depth",
    summary:
      "The azure badge in the home page title now carries a vertical gradient and a raised 3D edge, so it reads as a solid piece instead of a flat label.",
    tags: ["Improved"],
    changes: [
      {
        text: "The hero title's badge is now an azure gradient with a light top edge, a solid extruded side and a soft contact shadow.",
        tag: "Improved",
      },
      {
        text: "The badge keeps white text above the large-text contrast minimum in both themes and at every screen width.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-09-plans-dialog",
    date: "November 9, 2026",
    isoDate: "2026-11-09",
    title: "Plans Without Leaving the App",
    summary:
      "The upgrade button in the account menu now opens the full pricing section in a full-screen panel, so signed-in users can compare plans and pick one without going back to the marketing page.",
    tags: ["New"],
    changes: [
      {
        text: "The account menu's upgrade button opens plans and prices in a full-screen panel, the same section shown on the home page.",
        tag: "New",
      },
      {
        text: "The monthly and annual switch, the plan features and the sign-up buttons all work inside the panel.",
        tag: "New",
      },
      {
        text: "The panel closes with Escape, the close button or a click outside, and the page behind stays where it was.",
        tag: "Improved",
      },
      {
        text: "Pricing links in the footer, the help page and the error page now land on the pricing section instead of a missing anchor.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-11-08-signed-in-home-redirect",
    date: "November 8, 2026",
    isoDate: "2026-11-08",
    title: "Signed In? Straight to Work",
    summary:
      "Opening the site's home page while signed in now takes you to the dashboard instead of the marketing page. Signed-out visitors and search engines still see the landing page.",
    tags: ["Improved"],
    changes: [
      {
        text: "An account that opens the home page lands on the dashboard, where the work happens.",
        tag: "Improved",
      },
      {
        text: "The landing page stays public for visitors without an account and for search engines.",
        tag: "Improved",
      },
      {
        text: "Other public pages such as About and Integrations stay readable while signed in.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-08-all-chats-view",
    date: "November 8, 2026",
    isoDate: "2026-11-08",
    title: "Every Chat, One Page Away",
    summary:
      "When the sidebar fills up, a button at the bottom opens the full chats page: search, filters, multi-select and a new chat, all on one screen.",
    tags: ["New"],
    changes: [
      {
        text: "The sidebar shows the first eight chats; below them a button opens the full list.",
        tag: "New",
      },
      {
        text: "The chats page searches titles as you type and filters by active, archived, pinned or shared.",
        tag: "New",
      },
      {
        text: "Select mode picks several chats at once to archive or delete them in one go.",
        tag: "New",
      },
    ],
  },
  {
    id: "2026-11-08-integrations-pinned",
    date: "November 8, 2026",
    isoDate: "2026-11-08",
    title: "Integrations, Pinned to the Scroll",
    summary:
      "The integrations section now holds its place while you scroll through its three points. Each bar fills as you move through its point, and the panel on the side changes to a different view for each one.",
    tags: ["Improved"],
    changes: [
      {
        text: "The section stays pinned under the header, with the bar under each point filling as you scroll, so the list reads as a sequence rather than a block of text.",
        tag: "Improved",
      },
      {
        text: "The panel shows the wall of available services, then a secured connection for each account, then two separate accounts with their own data.",
        tag: "Improved",
      },
      {
        text: "On phones the panel sits above the points and only the titles and bars stay visible, so the whole sequence fits one screen.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-08-true-black",
    date: "November 8, 2026",
    isoDate: "2026-11-08",
    title: "A True Black Dark Theme, and a Switch You Can Reach",
    summary:
      "The dark theme is now neutral black instead of a blue-tinted grey, and the light/dark switch is in the header for everyone — you no longer need an account to change it.",
    tags: ["Improved", "Fixed"],
    changes: [
      {
        text: "Dark surfaces drop the blue cast: the page sits on black, cards on a single step of neutral grey, and the page glow is white instead of tinted.",
        tag: "Improved",
      },
      {
        text: "The theme switch now sits in the header on every page, so a visitor without an account can go back to the light theme after choosing dark once.",
        tag: "Fixed",
      },
      {
        text: "The browser bar colour follows the theme: black in dark, the light page colour in light.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-11-08-how-it-works-pinned",
    date: "November 8, 2026",
    isoDate: "2026-11-08",
    title: "How It Works, Pinned to Your Scroll",
    summary:
      "The how-it-works section now holds its place on screen while you scroll through the four steps. Each bar fills as you move through its step, and the panel on the side switches to that step's visual.",
    tags: ["Improved"],
    changes: [
      {
        text: "The section stays pinned under the header: the bar under each step title fills with the scroll already consumed, so the section shows how far along you are.",
        tag: "Improved",
      },
      {
        text: "The panel switches to a different view for every step — the agent picker, the connected tools, a chat answer with the store's best sellers, the dashboard — with a short crossfade.",
        tag: "Improved",
      },
      {
        text: "On phones the visual sits above the steps and only the active step's description shows, so the whole sequence fits one screen.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-08-integration-i18n",
    date: "November 8, 2026",
    isoDate: "2026-11-08",
    title: "Integration Descriptions in Your Language",
    summary:
      "Integration descriptions now follow the selected site language instead of always showing Italian. The navigation menus, the integrations page and the integration grid all use the localized text.",
    tags: ["Improved"],
    changes: [
      {
        text: "Integration descriptions are translated to English and shown in English on non-Italian versions of the site; Italian remains the source language.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-08-text-menus",
    date: "November 8, 2026",
    isoDate: "2026-11-08",
    title: "Menus Made of Words",
    summary:
      "The four navigation menus now read as plain lists: each row is a name with one line saying what it opens, with no icon tiles and no second color. The how-it-works example is rebuilt around the same idea, showing the setup next to the chat that produces the result.",
    tags: ["Improved"],
    changes: [
      {
        text: "Marketplace, Solutions, Resources and Integrations now open text menus: every entry is a link with a short description underneath, so the menu reads like an index instead of a grid of tiles.",
        tag: "Improved",
      },
      {
        text: "The mobile menu follows the same pattern: accordions list agent, solution and resource names with their description, without icon squares.",
        tag: "Improved",
      },
      {
        text: "The how-it-works example now pairs a setup column (agent picked, store connected) with a chat window that answers with the store's best sellers and a cart link.",
        tag: "Improved",
      },
      {
        text: "Removed the cursor glow, the repeated hover paragraph and the alternating magenta accent from the how-it-works section, leaving one brand accent.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-08-hero-localized",
    date: "November 8, 2026",
    isoDate: "2026-11-08",
    title: "Hero Title, Now in Your Language",
    summary:
      "The hero tagline that headlines the site — and the brand panel on the sign-in page — is now translated into all five supported languages, instead of staying in English on every locale.",
    tags: ["Improved"],
    changes: [
      {
        text: "The hero title reads naturally in Italian, Spanish, German and French, not just in English.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-08-login-split",
    date: "November 8, 2026",
    isoDate: "2026-11-08",
    title: "Sign-In Page, Split in Two",
    summary:
      "The sign-in page now uses a two-panel layout: a brand panel with the AgentCloud headline on the left, the sign-in form on the right. The sign-in options themselves are unchanged — Google, email and password, and the access code by email all work as before.",
    tags: ["Improved"],
    changes: [
      {
        text: "The left panel carries the AgentCloud logo, headline and free-trial note; below large screens it collapses to a compact logo header above the form.",
        tag: "Improved",
      },
      {
        text: "The form sits directly on the panel instead of a card, and gains a legal footer linking to Terms of Service, Privacy Policy and Refund Policy.",
        tag: "Improved",
      },
      {
        text: "Field placeholders are darker in the light theme, so they are readable instead of washing out.",
        tag: "Fixed",
      },
      {
        text: "The sign-in page no longer mixes languages: every visible string now follows the selected site language, instead of showing Italian labels on the English, Spanish, German and French versions.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-11-07-secondary-palette",
    date: "November 7, 2026",
    isoDate: "2026-11-07",
    title: "A Second Color, Taken from the Logo",
    summary:
      "The site now has a secondary palette drawn from the AgentCloud logo: four deep navy-to-azure tones that replace the generic blues, sky and indigo that used to sit next to the brand color. The brand blue is unchanged.",
    tags: ["Improved"],
    changes: [
      {
        text: "Cards, badges, agent accents, dashboard charts and the CLI sign-in page now use the logo's navy and azure instead of borrowed blue, sky, cyan and indigo tones.",
        tag: "Improved",
      },
      {
        text: "Page glows are now a single tonal wash from the same palette, replacing the mixed azure, red and violet spots that pulled the eye away from the content.",
        tag: "Improved",
      },
      {
        text: "The light theme keeps the new tones readable: text and links drop to the darker step, so nothing turns pale on white.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-07-hero-signin",
    date: "November 7, 2026",
    isoDate: "2026-11-07",
    title: "Write First, Sign In to Send",
    summary:
      "The hero question box is open to everyone now: you can type your question straight away, and the sign-in prompt appears only when you press Enter or the send button. The landing FAQ is also shorter, with the seven questions that matter most.",
    tags: ["Improved"],
    changes: [
      {
        text: "Guests can type in the hero input; pressing Enter or the send button opens the sign-in prompt.",
        tag: "Improved",
      },
      {
        text: "The landing FAQ now shows seven core questions instead of a long list.",
        tag: "Improved",
      },
      {
        text: "The hero no longer shows suggestion pills under the input: you just type your own question.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-07-agent-pillars",
    date: "November 7, 2026",
    isoDate: "2026-11-07",
    title: "Agent Foundations: Secure Connections, Knowledge and Traces",
    summary:
      "The five pillars behind every agent are now real: encrypted OAuth connections with automatic refresh, persistent knowledge bases used in chat, sanitized traces with retention, least-privilege manifests for all 26 agents, and a permanent evaluation suite.",
    tags: ["New", "Security", "Improved"],
    changes: [
      {
        text: "OAuth connections now perform the full token exchange in the callback, store tokens encrypted with AES-256-GCM, refresh them automatically before expiry, and revoke them on disconnect. Tokens never appear in responses or logs.",
        tag: "Security",
      },
      {
        text: "Agents can keep a knowledge base: documents are chunked, embedded and retrieved per tenant and agent, and the chat answers with citations from the retrieved context.",
        tag: "New",
      },
      {
        text: "Agent runs write sanitized traces (secrets, emails and long strings are scrubbed) to Supabase with configurable retention, so a tenant can inspect what happened without exposing credentials.",
        tag: "New",
      },
      {
        text: "All 26 agent manifests were rewritten with least-privilege scopes and per-agent guardrails, so each agent only asks for the access it actually uses.",
        tag: "Improved",
      },
      {
        text: "A permanent evaluation suite (npm run eval) covers golden cases, cross-tenant isolation, prompt injection from documents, token leakage and OAuth refresh.",
        tag: "New",
      },
    ],
  },
  {
    id: "2026-11-06-unslop-landing",
    date: "November 6, 2026",
    isoDate: "2026-11-06",
    title: "Landing Page: Calm, Technical, Precise",
    summary:
      "Deep craft pass on the landing: neutral graphite surfaces, one blue accent used rarely, sentence-case copy, and a single fade-in entrance.",
    tags: ["Improved"],
    changes: [
      {
        text: "Landing background radial wash removed; surfaces stay neutral graphite.",
        tag: "Improved",
      },
      {
        text: "Hero hairline gradient and gradient send button replaced with solid brand accent.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-06-unslop",
    date: "November 6, 2026",
    isoDate: "2026-11-06",
    title: "UI Craft Pass: Quieter Chrome, Calmer Surfaces",
    summary:
      "A platform-wide cleanup of visual noise: gradients, glows and radial washes are gone from chrome and surfaces, labels are sentence case, and motion is limited to meaningful feedback.",
    tags: ["Improved"],
    changes: [
      {
        text: "Removed gradient text, brand-to-purple gradients on buttons and avatars, and colored glows across the platform.",
        tag: "Improved",
      },
      {
        text: "Radial color washes removed from the landing background; surfaces stay neutral.",
        tag: "Improved",
      },
      {
        text: "Uppercase tracked labels converted to sentence case; hover-scale and transition-all removed.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-06",
    date: "November 6, 2026",
    isoDate: "2026-11-06",
    title: "Mobile Usability Pass: Stable Viewports and Bigger Tap Targets",
    summary:
      "A responsive cleanup so the product is comfortable on phones: the chat composer stays usable with the keyboard open, inputs no longer zoom the page, and controls are easier to hit.",
    tags: ["Fixed", "Improved"],
    changes: [
      {
        text: "The chat header on phones is now a single row: a floating bar used to cover the chat's own buttons, hiding the Dashboard button and showing the cart twice. The account avatar menu now lives in the chat header.",
        tag: "Fixed",
      },
      {
        text: "Chat on mobile no longer fights the keyboard: the composer stays visible above the iOS/Android keyboard and the layout follows the real visible viewport.",
        tag: "Fixed",
      },
      {
        text: "Inputs are at least 16px on phones, removing the automatic Safari/Chrome zoom when focusing a field.",
        tag: "Fixed",
      },
      {
        text: "Tap targets raised to 44px on mobile across dashboard and chat headers, cart controls, modals and the language switcher.",
        tag: "Improved",
      },
      {
        text: "Pages now use dynamic viewport units (dvh), so layouts track the real screen height as the mobile browser chrome collapses.",
        tag: "Improved",
      },
      {
        text: "Dialogs scroll instead of being cut off on short screens, cart rows stack their price and actions below the text, and the subscription history shows cards instead of a table on phones.",
        tag: "Improved",
      },
      {
        text: "Solution card arrows are visible without hovering on touch devices, and focusing the home page input on a phone scrolls it above the keyboard.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-04",
    date: "November 4, 2026",
    isoDate: "2026-11-04",
    version: "v0.6.0",
    title: "New plans and a sharper focus on e-commerce and resale",
    summary:
      "AgentCloud now focuses on e-commerce and resale businesses. New pricing plans (Starter, Growth, Scale), a 14-day free trial, and an Agent Store with coming-soon resell agents.",
    tags: ["Improved", "New"],
    docLink: {
      href: "/docs/billing",
      label: "Read billing documentation",
    },
    changes: [
      {
        text: "Introduced three plans: Starter (€19/mo), Growth (€49/mo) and Scale (€149/mo), with annual billing at −20%.",
        tag: "New",
      },
      {
        text: "Added a 14-day free trial with everything included — no card required.",
        tag: "New",
      },
      {
        text: "Renamed the catalog to Agent Store with Store/Resell filters and Coming soon badges.",
        tag: "Improved",
      },
      {
        text: "Replaced token-based quotas in the UI with credits.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-02",
    date: "November 2, 2026",
    isoDate: "2026-11-02",
    version: "v0.5.0",
    title: "Split-Screen Sky Auth, Redesigned Account Menu & Help Center",
    summary:
      "A major visual and functional update introducing our interactive sky authentication experience, granular account controls with live credits, and an instant-search Help Center.",
    tags: ["New", "Improved"],
    docLink: {
      href: "/docs/getting-started/create-account",
      label: "Read Auth & Account Documentation",
    },
    changes: [
      {
        text: "Introduced split-screen authentication with high-definition 3D cloud atmosphere and 1-click Google OAuth login.",
        tag: "New",
      },
      {
        text: "Redesigned Account Menu featuring a live available credits counter, instant theme switcher (Light, Dark, System), and background cloud effects toggle.",
        tag: "New",
      },
      {
        text: "Launched searchable Help Center with category accordions and direct escalation to support staff.",
        tag: "New",
      },
      {
        text: "Integrated quick notifications bell and cart checkout preview directly into dashboard and chat top headers.",
        tag: "Improved",
      },
      {
        text: "Brand-new custom 404 error experience and animated system loading screens.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-10-28",
    date: "October 28, 2026",
    isoDate: "2026-10-28",
    version: "v0.4.8",
    title: "Shopify Store Automation & E-commerce Agent Suite",
    summary:
      "Full two-click Shopify integration paired with specialized autonomous agents to handle order tracking, stock replenishment, and morning sales briefs.",
    tags: ["New", "Improved"],
    docLink: {
      href: "/docs/integrations/shopify",
      label: "Read Shopify Integration Guide",
    },
    changes: [
      {
        text: "Two-click OAuth Shopify connector syncing products, live inventory counts, and order fulfillment states.",
        tag: "New",
      },
      {
        text: "Business Manager Agent can now analyze live store performance, calculate net sales, and alert on low-stock items.",
        tag: "New",
      },
      {
        text: "Customer Support Agent can now consult real-time order history to answer delivery questions accurately.",
        tag: "Improved",
      },
      {
        text: "Added automatic webhook verification and hardened external webhook ingress security.",
        tag: "Security",
      },
    ],
  },
  {
    id: "2026-10-20",
    date: "October 20, 2026",
    isoDate: "2026-10-20",
    version: "v0.4.5",
    title: "Apps & Client Ecosystem Showcase",
    summary:
      "Unveiling dedicated feature portals and technical previews for our upcoming Desktop, Mobile, CLI, and Chrome extension surfaces.",
    tags: ["New"],
    docLink: {
      href: "/docs/apps/ecosystem-overview",
      label: "Explore Client Ecosystem",
    },
    changes: [
      {
        text: "Published dedicated overview portals for Desktop (/desktop), Mobile (/mobile), CLI (/cli), and Browser Extension (/extension).",
        tag: "New",
      },
      {
        text: "Added quick-copy command components for terminal workflow previews.",
        tag: "New",
      },
      {
        text: "Standardized 'Coming Soon' and 'Available' status indicators across the product footprint.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-10-15",
    date: "October 15, 2026",
    isoDate: "2026-10-15",
    version: "v0.4.0",
    title: "Autonomous Approvals Gatekeeper & Multi-Format Report Exports",
    summary:
      "Human-in-the-loop safety controls allowing teams to inspect and approve high-stakes actions, alongside direct document exports.",
    tags: ["New", "Security", "Fixed"],
    docLink: {
      href: "/docs/agents/autonomous-schedules",
      label: "Read Autonomous Approvals Guide",
    },
    changes: [
      {
        text: "Human Approvals queue: high-stakes agent operations (refunds, mass outreach) pause for admin sign-off before executing.",
        tag: "Security",
      },
      {
        text: "One-click export of agent outputs to Microsoft Excel (.xlsx), PDF documents (.pdf), and Microsoft Word (.docx).",
        tag: "New",
      },
      {
        text: "Expanded chat input composer with file attachment previews and audio dictation support.",
        tag: "Improved",
      },
      {
        text: "Fixed viewport layout shift on mobile Safari and Chrome when virtual keyboards open.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-09-30",
    date: "September 30, 2026",
    isoDate: "2026-09-30",
    version: "v0.3.5",
    title: "Custom Agent Skills & Community Plugin Catalog",
    summary:
      "Extending agents with modular SKILL.md packages and community plugin bundles for tailored operational logic.",
    tags: ["New", "Improved"],
    docLink: {
      href: "/docs/skills",
      label: "Create a Skill in 10 Minutes",
    },
    changes: [
      {
        text: "Launched SKILL.md specification for defining custom agent procedures, risk profiles, and reference data.",
        tag: "New",
      },
      {
        text: "Built downloadable starter skill template and in-browser validator checking security bounds and line limits.",
        tag: "New",
      },
      {
        text: "Introduced Plugins catalog (/plugins) with one-click package installation.",
        tag: "New",
      },
    ],
  },
];
