import type { ChangelogEntry } from "@/lib/changelog";

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    id: "2027-01-01-point-at-anything-on-a-page",
    date: "January 1, 2027",
    isoDate: "2027-01-01",
    title: "Point at Anything on a Page and Ask Your Agent",
    summary:
      "Select an element in the built-in browser, draw on the page, and send it to the chat with your request.",
    tags: ["New"],
    showPopup: false,
    changes: [
      {
        text: "Desktop app 0.9, for Windows and Linux: select anything on a page in the built-in browser and add it to your message, with a picture of the page.",
        tag: "New",
      },
      {
        text: "Draw on the page with a pencil, rectangles and text to show your agent exactly what you mean.",
        tag: "New",
      },
      {
        text: "Hold Alt to see sizes, margins and distances in pixels.",
        tag: "New",
      },
      {
        text: "Connect Curriculuxe to your AgentCloud account. Nothing is linked until you approve.",
        tag: "New",
      },
    ],
  },
  {
    id: "2026-12-31-connect-maxthenics",
    date: "December 31, 2026",
    isoDate: "2026-12-31",
    title: "Start Your Project from the Chat, and a Smoother Terminal App",
    summary:
      "Run your project next to the chat, link your folders without trouble, and sign in to the terminal app from your browser again.",
    tags: ["New", "Fixed"],
    showPopup: false,
    changes: [
      {
        text: "Connect Maxthenics: your agents read your workout plans, and you can send a plan to an agent.",
        tag: "New",
      },
      {
        text: "Desktop app: start your project's server from the built-in browser with one click, once its folder is linked.",
        tag: "New",
      },
      {
        text: "Desktop app: you can link a folder from a new, empty chat again.",
        tag: "Fixed",
      },
      {
        text: "Terminal app: signing in from the browser works again.",
        tag: "Fixed",
      },
      {
        text: "Terminal app: updates now install on Windows. If you have version 0.8.1 on Windows, reinstall it once to get 0.8.2.",
        tag: "Fixed",
      },
      {
        text: "Terminal app: deleting text on Mac and Linux and pasting several lines now work as expected.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-12-29-update-the-desktop-app-from-the-chat",
    date: "December 29, 2026",
    isoDate: "2026-12-29",
    title: "Update the Desktop App Right from the Chat",
    summary:
      "New versions, news and your business details are now easier to reach, without leaving what you are doing.",
    tags: ["New", "Improved", "Fixed"],
    showPopup: false,
    changes: [
      {
        text: "Desktop app: a button in the chat tells you when a new version is out. From version 0.8, Windows and the Linux AppImage install it without leaving the app.",
        tag: "New",
      },
      {
        text: "See what's new without leaving the chat: open the latest updates from the top bar.",
        tag: "New",
      },
      {
        text: "Your businesses now show their website's logo, so you can tell them apart at a glance.",
        tag: "New",
      },
      {
        text: "Edit each business from Settings: name, website, tone of voice and what you sell. Agents now know your website too.",
        tag: "Improved",
      },
      {
        text: "Reach all AgentCloud apps and extensions straight from the dashboard.",
        tag: "Improved",
      },
      {
        text: "Fixed the list of agents being cut off at the top of the chat.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-12-28-folder-files-next-to-the-chat",
    date: "December 28, 2026",
    isoDate: "2026-12-28",
    title: "Fork Any Chat, Pin Replies and Listen to Them",
    summary:
      "Take a conversation in a new direction without losing the original, and open your folder's files right next to the chat.",
    tags: ["New", "Improved", "Fixed"],
    showPopup: false,
    changes: [
      {
        text: "Fork a chat from any message: continue in a new chat, or edit your question and send it again. The original stays as it is.",
        tag: "New",
      },
      {
        text: "Pin the AI replies you want to find again, or have them read aloud.",
        tag: "New",
      },
      {
        text: "Desktop app: browse the folder you linked and open its files next to the chat. Files that may hold passwords or keys stay closed.",
        tag: "New",
      },
      {
        text: "Desktop app: go back and forward between pages with two new buttons.",
        tag: "New",
      },
      {
        text: "Connect Semplycode: send a code analysis to an agent and read its answer in the Semplycode chat.",
        tag: "New",
      },
      {
        text: "Your light or dark theme is now saved in your account and follows you on every device.",
        tag: "Improved",
      },
      {
        text: "Buying an agent without being signed in now takes you to sign in, then back to the same page.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-12-27-usage-page-and-support-agent",
    date: "December 27, 2026",
    isoDate: "2026-12-27",
    title: "See Your Plan Limits, and a Support Agent That Knows Your Business",
    summary:
      "Check how many credits you have left at any time, and let the Support Agent answer customers from your own documents.",
    tags: ["New"],
    showPopup: false,
    changes: [
      {
        text: "Connect Resumari: your agents transcribe YouTube videos, and you can send a Resumari answer to an agent.",
        tag: "New",
      },
      {
        text: "New Pricing and Goals pack by Vertex Startup: persuasive pricing and a method to turn a goal into a dated plan.",
        tag: "New",
      },
      {
        text: "See what's left of your credits for the next 5 hours, the week and the month, next to what each plan includes. Usage figures are now accurate and count every run.",
        tag: "New",
      },
      {
        text: "Upload your policies, price lists and FAQs: agents answer from them, and the Support Agent can reply to customer emails on its own (off until you turn it on) or wait for your approval, with an alert when a customer needs you.",
        tag: "New",
      },
      {
        text: "Make the dashboard yours: move, hide or widen each panel, and find the same layout on all your devices.",
        tag: "New",
      },
      {
        text: "See what your agents did, step by step: open any answer's activity to read the searches, emails or commands behind it, and which connected apps and skills they used, each app with its logo.",
        tag: "New",
      },
      {
        text: "A ready-made daily automation prepares emails to win back abandoned carts, and if you have more than one Shopify store you choose which one your agents work on.",
        tag: "New",
      },
    ],
  },
  {
    id: "2026-12-26-agents-on-github-and-shared-memory",
    date: "December 26, 2026",
    isoDate: "2026-12-26",
    title: "Agents That Work on GitHub, Remember You and Talk Across Chats",
    summary:
      "Your agents can now take a code change from branch to pull request, remember what you tell them, and share information between chats.",
    tags: ["New", "Improved", "Fixed"],
    showPopup: false,
    changes: [
      {
        text: "Meet Cloudy, your assistant, now with a face of its own. Every agent has one too, and you can give each a name only you see.",
        tag: "New",
      },
      {
        text: "Agents create branches, commit, open and review pull requests, and can fix failing tests even while AgentCloud is closed.",
        tag: "New",
      },
      {
        text: "Tell an agent once: it remembers your instructions across all agents, sets up connections, skills and scheduled tasks from a message, and can read and message your other chats.",
        tag: "New",
      },
      {
        text: "Let the assistant work on your own server, approving each command.",
        tag: "New",
      },
      {
        text: "Editable whiteboards, plus Word and Excel downloads for documents and sheets.",
        tag: "New",
      },
      {
        text: "Follow the live plan, write while an agent is working, and see time and tokens for each reply. Adjustable sounds tell you when it's done.",
        tag: "Improved",
      },
      {
        text: "Scheduled tasks and inbox checks now run on time.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-12-24-video-editing-and-desktop-0-6",
    date: "December 24, 2026",
    isoDate: "2026-12-24",
    title: "Create and Edit Videos in Chat, and Desktop App 0.6",
    summary:
      "Describe the video you want or add your own clips, and your agent delivers a finished video you can watch, revise and download in chat. On Linux, the new desktop app saves it to your folder.",
    tags: ["New", "Fixed", "Coming soon", "Security"],
    showPopup: false,
    changes: [
      {
        text: "Ask the assistant, Social Media or SEO Content agent for a video. Add your own clips and music, up to 200 MB per file, then watch, revise and download it in chat. Four video skills cover Reels and TikTok, product ads, animated captions and clip editing. Videos come with active paid plans, up to 3 minutes in 1080p.",
        tag: "New",
      },
      {
        text: "Desktop app 0.6 for Linux: install the apps and dashboards your agents build in chat, and save finished videos to your linked folder. Windows and Mac are coming soon.",
        tag: "New",
      },
      {
        text: "Connected apps: WooCommerce prices show in your store's currency, custom apps with an access key connect, and agents can add Google Docs tables, build Google Forms, run Google Analytics reports and tag Mailchimp contacts.",
        tag: "Fixed",
      },
      {
        text: "Documents you give your agents, files they create in chat, your own skills and your notification settings are now saved, and in-app notifications arrive.",
        tag: "Fixed",
      },
      {
        text: "On phones, pages opened from the menu now start at the top, closing the menu keeps your place, and the Marketplace list is shorter.",
        tag: "Fixed",
      },
      {
        text: "Nine agents we are still building, including CRM, WhatsApp and Invoice, are now marked as coming soon and can't be added to your cart.",
        tag: "Coming soon",
      },
      {
        text: "Stronger protection for your files when you link a folder in desktop app 0.6, and for web pages, stores and custom apps your agents connect to.",
        tag: "Security",
      },
    ],
  },
  {
    id: "2026-12-23-seven-day-trial-and-free-plan",
    date: "December 23, 2026",
    isoDate: "2026-12-23",
    title: "Keep Chatting After Your Trial, and Phone Menus That Fit",
    summary:
      "New accounts get 7 days of Pro, then stay on the Free plan with the assistant. Menus on phones now fit the screen.",
    tags: ["Improved", "Fixed", "Security"],
    showPopup: false,
    changes: [
      {
        text: "New accounts get 7 days of Pro, then keep chatting with the assistant on the Free plan: chat no longer stops when the trial ends.",
        tag: "Improved",
      },
      {
        text: "The Free plan includes 50 credits a day with the assistant, with no message limit.",
        tag: "Improved",
      },
      {
        text: "Side panels in chat stay open when you refresh, and the Summary is always visible on large screens with Pro and Max.",
        tag: "Improved",
      },
      {
        text: "If an agent asks you something while you are reading further up, a notice shows the question and takes you to it.",
        tag: "Improved",
      },
      {
        text: "Menus on phones now fit the screen, and every dashboard section is easy to reach.",
        tag: "Fixed",
      },
      {
        text: "Fixed sign-in problems for people whose name uses characters such as Ł or 漢.",
        tag: "Fixed",
      },
      {
        text: "Stronger protection for accounts, payments, personal data and file previews.",
        tag: "Security",
      },
    ],
  },
  {
    id: "2026-12-22-sub-agents-in-chat",
    date: "December 22, 2026",
    isoDate: "2026-12-22",
    title: "Sub-Agents for Big Tasks, and the App in All 15 Languages",
    summary:
      "When a request is large, the agent you are chatting with can hand parts of it to sub-agents that work in parallel, then use what they found to answer you. The chat, dashboard, pricing, onboarding and Help Center now speak all 15 languages instead of falling back to English.",
    tags: ["New", "Improved", "Fixed"],
    showPopup: false,
    changes: [
      {
        text: "Your agent can split a big task among sub-agents that work in parallel and bring their findings back into its answer.",
        tag: "New",
      },
      {
        text: "Follow each sub-agent in the side panel: its task, status, steps, credits and result, on mobile too.",
        tag: "New",
      },
      {
        text: "Sub-agents ask for your approval before any action that needs it, and Stop halts them all.",
        tag: "New",
      },
      {
        text: "Each sub-agent is capped at 50 credits, and its usage counts toward your plan like any other run.",
        tag: "New",
      },
      {
        text: "Chat, dashboard, pricing, onboarding, the Help Center and the integration guides are now translated in all 15 languages, along with verification codes and Telegram bot replies. Agent and skill catalogs and legal pages are still in English.",
        tag: "Improved",
      },
      {
        text: "Public pages load less text: your browser now downloads only the language you are reading.",
        tag: "Improved",
      },
      {
        text: "The home page headline was out of date in ten languages, and the step-by-step hints on the Integrations page showed in Italian whatever language you chose. Both now follow your language.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-12-21-help-center-competitors-and-customers",
    date: "December 21, 2026",
    isoDate: "2026-12-21",
    title: "Find Out How to Research Competitors and New Customers",
    summary:
      "The Help Center now explains how your agents can study the competitors in your niche and find potential customers and small businesses to work with.",
    tags: ["Improved"],
    showPopup: false,
    changes: [
      {
        text: "The Help Center now answers how to research the competitors in your niche, and how to find potential customers and small businesses to work with, with sources for every result.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-12-20-terminal-app-redesign",
    date: "December 20, 2026",
    isoDate: "2026-12-20",
    title: "A Redesigned Terminal App, Now Free to Try",
    summary:
      "Chat with your agents from the terminal without an account, in a cleaner interface that matches the website's catalog and prices.",
    tags: ["New", "Improved", "Fixed"],
    showPopup: false,
    changes: [
      {
        text: "Try the terminal app without an account: 5 free messages a day, just like on the website. Sign in to start your 14-day free trial.",
        tag: "New",
      },
      {
        text: "The terminal chat is redesigned and easier to read, with your account, plan and remaining free messages always in view.",
        tag: "Improved",
      },
      {
        text: "The terminal app now lists the same agents and prices as the website, split into available and coming soon, with clearer help in Italian.",
        tag: "Improved",
      },
      {
        text: "Signing in with email and password works again: pressing Enter now confirms the password.",
        tag: "Fixed",
      },
      {
        text: "You stay signed in instead of being asked to log in again when your session renews.",
        tag: "Fixed",
      },
      {
        text: "Errors such as running out of free messages are now shown instead of being silently dropped.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-12-07-free-trial-automations-and-dashboard",
    date: "December 7, 2026",
    isoDate: "2026-12-07",
    title: "A 14-Day Free Trial, Automations From the Chat, and a Clearer Dashboard",
    summary:
      "Try everything free for 14 days, turn any chat into a recurring automation, decide how much each agent can do on its own, and see the results of your agents at a glance.",
    tags: ["New", "Improved", "Fixed"],
    showPopup: true,
    highlights: [
      "A 14-day free trial with every feature and 1,000 credits, no card needed.",
      "Turn any chat into an automation from the + menu.",
      "Approve or reject waiting actions right from the chat.",
    ],
    changes: [
      {
        text: "Every account without a plan now gets a 14-day free trial with every feature and 1,000 credits, no card needed. If you were already signed up, your trial starts today. When it ends, your chats, data and settings stay available, and a plan lets you keep messaging your agents.",
        tag: "New",
      },
      {
        text: "Turn any chat into an automation from the + menu, start from ready-made automation ideas for your industry, and type / for quick commands.",
        tag: "New",
      },
      {
        text: "Each agent has its own settings page with how much it can do on its own, which actions need your OK and a spending cap per run. A new Assistant tab sets your default agent, tone and reply language.",
        tag: "New",
      },
      {
        text: "Approve or reject waiting actions right from the chat or the notification bell, see what your agents achieved in the new Results section, and run an automation on demand with Run now.",
        tag: "New",
      },
      {
        text: "A new pricing page compares every plan side by side, you can cancel or resume your subscription from the Subscriptions page, and setup now adapts to your type of business and ends with a personal automation plan.",
        tag: "Improved",
      },
      {
        text: "Business Brain, Costs and usage and a single Connections page are in the menu, you can ask about selected text in a side chat, and agent names and categories now follow your language, with full Spanish, German and French translations.",
        tag: "Improved",
      },
      {
        text: "Chat replies no longer hang and recover on their own from temporary errors, the dashboard is faster and no longer scrolls sideways on laptops, and apps no longer show up twice in the list.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-11-25-setup-on-your-schedule",
    date: "November 25, 2026",
    isoDate: "2026-11-25",
    title: "Set Up on Your Schedule",
    summary:
      "The first-run setup no longer holds up the app: leave it whenever you want and pick it up later, with every answer you already gave kept.",
    tags: ["New"],
    showPopup: false,
    highlights: [
      "Close the first-run setup anytime and jump straight into your workspace.",
      "Your answers are saved automatically so you can resume right where you left off.",
    ],
    changes: [
      {
        text: "Close the setup and get straight to work. It comes back the next time you open the app, right where you left off, with your answers saved.",
        tag: "New",
      },
    ],
  },
  {
    id: "2026-11-24-attach-files-and-drive-documents",
    date: "November 24, 2026",
    isoDate: "2026-11-24",
    title: "Your Recent Files and Google Drive, One Click From the Chat",
    summary:
      "The attach button now opens a panel with the files and artifacts you created recently and the documents in your connected Google Drive, so you rarely need to browse your computer.",
    tags: ["New", "Fixed"],
    showPopup: true,
    highlights: [
      "Pick recent files and artifacts directly from the chat attach button.",
      "Browse and attach documents from your connected Google Drive in one click.",
      "Wrong URLs now show a proper not-found page instead of redirecting to sign-in.",
    ],
    changes: [
      {
        text: "The attach button in the chat opens a panel where you can pick your recent files and artifacts or a document from a connected Google Drive, besides uploading from your computer.",
        tag: "New",
      },
      {
        text: "A wrong address now shows a proper \"page not found\" instead of sending you to the login screen.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-11-18-language-faq-and-honest-pages",
    date: "November 18, 2026",
    isoDate: "2026-11-18",
    title: "Your Language, a Public FAQ, and Pages That Tell the Truth",
    summary:
      "The documentation home now follows the language you picked, a public FAQ answers the questions people ask before signing up, every page points search engines to its own address, and the copy stops promising what the product does not do.",
    tags: ["New", "Improved", "Fixed"],
    changes: [
      {
        text: "The documentation home page now follows the language you chose, in all 15 languages, with Arabic reading right to left.",
        tag: "Improved",
      },
      {
        text: "A public FAQ answers the questions people actually ask - pricing, refunds, setup time - without an account, linked from the footer and shown directly in search results.",
        tag: "New",
      },
      {
        text: "A shared link now opens the page you meant: each page names itself to search engines instead of borrowing the home page's address, and every public page can be listed.",
        tag: "Improved",
      },
      {
        text: "Agents and plans are described as they really work: no same-day setup promise, no 14-day trial that does not exist, no compliance badge we have not earned, no invented customer reviews. The highlighted plan reads \"Recommended\" instead of \"Most chosen\", which suggested usage numbers we do not publish.",
        tag: "Fixed",
      },
      {
        text: "Buttons are easier to hit on a phone, and the site is clearer with a screen reader: decorative images are no longer read out twice and each part of the page is named once.",
        tag: "Improved",
      },
      {
        text: "Colors, spacing and heading sizes now follow one shared system, so pages look and read consistently.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-17-plan-prices-match-checkout",
    date: "November 17, 2026",
    isoDate: "2026-11-17",
    title: "Plan Prices Match Checkout",
    summary:
      "The price shown for each plan now matches the amount used at checkout, including annual billing.",
    tags: ["Fixed"],
    changes: [
      {
        text: "Monthly and annual plan prices now match the exact amount charged at checkout.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-11-13-arabic-reads-right-to-left",
    date: "November 13, 2026",
    isoDate: "2026-11-13",
    title: "The Site Now Reads Right to Left in Arabic",
    summary:
      "Arabic was announced but never implemented: the page was still drawn from the left, with the menu on the wrong side and the text against the reading direction. Now the whole interface follows the language.",
    tags: ["Fixed"],
    changes: [
      {
        text: "In Arabic the menu, the headings and the buttons now sit on the right, the way an Arabic reader expects: before the page kept the left-to-right layout.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-11-12-readable-text-and-fixed-surfaces",
    date: "November 12, 2026",
    isoDate: "2026-11-12",
    title: "Text You Can Read, Surfaces That Show Up",
    summary:
      "Secondary text now clears the legibility bar on both the light and the dark theme, the file and output previews no longer vanish on a white page, and the Google button finally reacts to the mouse.",
    tags: ["Improved", "Fixed"],
    changes: [
      {
        text: "Secondary text is legible again: captions and notes now clear the readability bar on both the light and the dark theme.",
        tag: "Improved",
      },
      {
        text: "The Continue with Google button on sign-in and sign-up now reacts to the mouse: before it stayed still.",
        tag: "Fixed",
      },
      {
        text: "File and output previews no longer disappear when you open the app in the light theme.",
        tag: "Fixed",
      },
      {
        text: "Every tool appears once in the integrations list: before Mailchimp, WhatsApp, Facebook and Instagram showed up twice.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-11-12-session-header-spoofing",
    date: "November 12, 2026",
    isoDate: "2026-11-12",
    title: "A Hand-Made Request Can No Longer Pretend to Be You",
    summary:
      "A request built by hand could pass itself off as another signed-in user. That is closed: a request is now only ever treated as the account it really belongs to.",
    tags: ["Security"],
    changes: [
      {
        text: "A request built by hand can no longer pass itself off as another signed-in user.",
        tag: "Security",
      },
    ],
  },
  {
    id: "2026-11-11-try-agent-section",
    date: "November 11, 2026",
    isoDate: "2026-11-11",
    title: "Try the Agent Without Leaving the Page",
    summary:
      "The home page now ends with a second box to write in: you ask for what you need and the agent answers you straight away, with the same free daily messages as the box at the top of the page.",
    tags: ["New"],
    changes: [
      {
        text: "The home page now ends with a second composer: write your request and the agent answers you straight away.",
        tag: "New",
      },
      {
        text: "Visitors can try it before signing in; the daily free message limit still applies.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-10-referral-invites-fixed",
    date: "November 10, 2026",
    isoDate: "2026-11-10",
    title: "Referral Bonuses Are Credited, and the Invite Link Copies Again",
    summary:
      "Two silent bugs in the referral programme are fixed: the three bonus messages promised by a friend's invite are now credited to your account, and the Copy link button in the invite banner is reachable again.",
    tags: ["Fixed"],
    changes: [
      {
        text: "The three bonus messages from a friend's invite are now credited to your account.",
        tag: "Fixed",
      },
      {
        text: "The Copy link button in the invite banner is reachable again: it survives closing the subscription window and falls back to a manual copy when the clipboard is refused.",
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
      {
        text: "The language selector in the footer now spells out the current language and opens the full list.",
        tag: "Improved",
      },
      {
        text: "Integration descriptions follow the language you chose.",
        tag: "Improved",
      },
      {
        text: "The headline of the home page reads naturally in every supported language.",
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
    id: "2026-11-08-true-black",
    date: "November 8, 2026",
    isoDate: "2026-11-08",
    title: "Switch Between Light and Dark Without an Account",
    summary:
      "The light and dark switch now sits in the header on every page, so a visitor without an account can go back to the light theme after choosing dark once.",
    tags: ["Fixed"],
    changes: [
      {
        text: "The light and dark switch now sits in the header on every page, so a visitor without an account can go back to the light theme.",
        tag: "Fixed",
      },
    ],
  },
  {
    id: "2026-11-08-login-split",
    date: "November 8, 2026",
    isoDate: "2026-11-08",
    title: "The Sign-In Page Speaks Your Language",
    summary:
      "The sign-in page no longer mixes languages: every visible label follows the language you chose, and the legal documents are one click away.",
    tags: ["Fixed", "New"],
    changes: [
      {
        text: "The sign-in page no longer mixes languages: every label follows the language you chose.",
        tag: "Fixed",
      },
      {
        text: "The sign-in page links to the Terms of Service, the Privacy Policy and the Refund Policy.",
        tag: "New",
      },
    ],
  },
  {
    id: "2026-11-07-hero-signin",
    date: "November 7, 2026",
    isoDate: "2026-11-07",
    title: "Write First, Sign In to Send",
    summary:
      "The box on the home page is open to everyone: you can type your question straight away, and the sign-in window appears only when you press Enter or the send button.",
    tags: ["Improved"],
    changes: [
      {
        text: "Anyone can type in the box on the home page; the sign-in window appears only when the message is sent.",
        tag: "Improved",
      },
    ],
  },
  {
    id: "2026-11-07-agent-pillars",
    date: "November 7, 2026",
    isoDate: "2026-11-07",
    title: "Agents That Remember, Trace and Ask for Less",
    summary:
      "The five pillars behind every agent are now real: encrypted connections that refresh themselves, knowledge bases used in chat, sanitised traces with retention, and least-privilege access for every agent.",
    tags: ["New", "Security", "Improved"],
    changes: [
      {
        text: "Connected services exchange tokens securely, refresh them automatically and revoke them when you disconnect.",
        tag: "Security",
      },
      {
        text: "Agents can keep a knowledge base: your documents are retrieved per workspace and the answer cites them.",
        tag: "New",
      },
      {
        text: "Every agent run leaves a sanitised trace, so you can see what happened without exposing credentials.",
        tag: "New",
      },
      {
        text: "Each agent now asks only for the access it really uses.",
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
    title: "A Help Center and Live Credits in Your Account",
    summary:
      "The account menu now shows your available credits next to the theme switch, and the new help center is searchable: find the answer yourself or reach support in one click.",
    tags: ["New"],
    docLink: {
      href: "/docs/getting-started/create-account",
      label: "Read Auth & Account Documentation",
    },
    changes: [
      {
        text: "The help center is searchable: find the answer or reach support in one click.",
        tag: "New",
      },
      {
        text: "The account menu shows your available credits and the theme switch side by side.",
        tag: "New",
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
        text: "Incoming webhooks are verified automatically and unknown sources are rejected.",
        tag: "Security",
      },
    ],
  },
  {
    id: "2026-10-20",
    date: "October 20, 2026",
    isoDate: "2026-10-20",
    version: "v0.4.5",
    title: "Pages for the Apps That Are Coming",
    summary:
      "Dedicated pages for the desktop app, the mobile app, the CLI and the browser extension, with a preview of what each one will do.",
    tags: ["Coming soon"],
    docLink: {
      href: "/docs/apps/ecosystem-overview",
      label: "Explore Client Ecosystem",
    },
    changes: [
      {
        text: "Dedicated pages for the desktop app, the mobile app, the CLI and the browser extension, with a preview of each.",
        tag: "Coming soon",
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
        text: "One-click export of agent results to Excel, PDF and Word.",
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
    title: "Give Your Agents Their Own Playbooks",
    summary:
      "Extend your agents with modular procedure packages and community plugin bundles, so the logic behind every task is yours to define.",
    tags: ["New", "Improved"],
    docLink: {
      href: "/docs/skills",
      label: "Create a Skill in 10 Minutes",
    },
    changes: [
      {
        text: "A new format lets you define custom procedures, risk levels and reference data for your agents.",
        tag: "New",
      },
      {
        text: "A starter template and an in-browser validator check your procedure before you install it.",
        tag: "New",
      },
      {
        text: "The plugin catalog installs a package in one click.",
        tag: "New",
      },
    ],
  },
];
