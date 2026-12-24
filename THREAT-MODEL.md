# Threat model: AgentCloud

<!-- threat-model-format: 1 -->

## System

Multi-tenant web platform where customers use AI agents that act on their connected accounts (mail, calendar, stores, repositories, social).
One Next.js application on Vercel serves pages, the API, webhooks and scheduled jobs. Supabase holds accounts and data.
Customers connect third-party accounts by OAuth and remote MCP servers; agents call them with the customer's tokens.
Model output is untrusted: it is steered by mail, web pages, documents and tool results that other people write.
Agents can run commands in a per-conversation cloud sandbox. Customers can publish HTML sites and install apps made by other customers.
Clients: web, command line, desktop (Electron, with local file and terminal access), browser extension, mobile.

## Principals

- P1 Anonymous visitor: anyone on the internet. Controls: requests to public paths, public agent chat, forms, published sites, share links. Trusted for: nothing.
- P2 Content author: writer of a mail, web page, document, review or MCP tool result that an agent reads. Controls: text that enters the model context. Trusted for: nothing; it must never act as an instruction.
- P3 Remote service: a connected MCP server, or a website an agent opens. Controls: responses, redirects, tool descriptions. Trusted for: its own data only.
- P4 Signed-in customer: one account, which is also one tenant. Controls: its prompts, files, skills, sites, apps, connections, tokens. Trusted for: its own tenant only.
- P5 API key holder: a program with an `ack_` key (agent run API, one agent) or an `act_` personal token. Controls: request bodies. Trusted for: what the owner of the key may do.
- P6 Provider: Stripe, PayPal, Shopify, Meta, Telegram. Controls: signed webhook events. Trusted for: events about accounts linked to it.
- P7 Scheduler: the hosting platform's cron jobs. Trusted for: starting jobs, not for choosing a tenant.
- P8 Operator: administrators, holders of the admin token, and people with access to hosting, database and repository. Trusted for: everything.

## Assets

- A1 Third-party access tokens of customers (Google, Microsoft, Meta, Shopify, GitHub, MCP). A leak gives access to customers' mail, stores and code.
- A2 Tenant data: conversations, documents, memory, runs, contacts. Must stay in the tenant.
- A3 The ability to act for a customer: send mail, message their clients, change a store or repository.
- A4 Sessions, personal tokens, API keys and command line login codes.
- A5 Platform secrets: service role key, signing and encryption keys, provider keys, release signing credentials.
- A6 Billing state: subscriptions, credits, coupons, free usage. Wrong state costs money.
- A7 The customer's computer, through the desktop app and the browser extension.
- A8 Personal data under privacy law, including shop customer data.

## Wanted

- W1 A customer reads or changes data of another tenant: conversations, documents, memory, runs, approvals. Where: S1, S2, S3, S4, S7. Why: A2 (assumed)
- W2 Third-party tokens reach a browser, a log, the model context, or another tenant. Where: S3, S5, S6. Why: A1 (assumed)
- W3 Text written by an outsider makes an agent send, delete, pay or publish without the customer's approval. Where: S2, S3, S7. Why: A3 (assumed)
- W4 A visitor gets a session, a token, or administrator rights. Where: S1, S5, S9, S11. Why: A4, A5 (assumed)
- W5 Code runs on a customer's computer, or local files are read outside the linked folder. Where: S12, S13. Why: A7 (assumed)
- W6 A forged or replayed event, or a client-chosen value, activates a plan, adds credits, or links an account. Where: S8, S10. Why: A6 (assumed)
- W7 A URL chosen by a customer or a remote server makes the platform reach an internal address. Where: S3, S6. Why: A5 (assumed)
- W8 A published site, app, file or shared chat runs script with access to another person's session. Where: S9. Why: A4 (assumed)

## Not wanted

None stated yet. The owners add the report classes that they close as not actionable.

## Validation

- V1 Unit tests run with `npm test`. Show a violation with a failing test beside the code it concerns.
- V2 Show a tenant violation with two accounts, and name the query or policy that lets the data through.
- V3 For a missing check in an API route, follow the request through `src/proxy.ts` and the handler. The proxy is not the only gate: paths that contain a dot skip it.
- V4 For a table reached from the browser, check the policies in all `supabase/*.sql` files. Later files replace earlier policies.
- V5 Test on a local or preview environment with test accounts, never against production data (assumed).

## Surfaces

### S1 Sessions, access gate and account routes

- paths: `src/proxy.ts`, `src/lib/public-paths.ts`, `src/lib/admin-access.ts`, `src/lib/admin-token.ts`, `src/lib/safe-redirect-path.ts`, `src/lib/supabase/**`, `src/app/auth/**`, `src/app/api/account/**`, `src/app/api/user/**`, `src/app/api/admin/**`
- reached by: P1, P4, P5
- input: cookies, Bearer tokens, internal header names, redirect targets, account changes
- invariants:
  - I1 Non-public API paths that pass the gate need a verified session. Enforced: `src/proxy.ts` `isPublicPath`.
  - I2 The internal user header is set only by the server; a client copy is removed. Enforced: `src/proxy.ts` `anonymousNext`, `resolveSession`.
  - I3 A handler takes the identity from the session, never from the body. Enforced: `src/lib/supabase/server.ts` `getSessionUser`.
  - I4 Personal tokens and API keys are stored only as hashes, and revoked ones are refused. Enforced: `src/lib/supabase/pat.ts` `resolveBearerCredential`.
  - I5 Administrator status comes from the server list or the profile role, and users cannot write that role. Enforced: `src/lib/admin-access.ts` `resolveIsAdmin`; `supabase/schema-admin-role.sql`.
  - I6 Admin API routes need the admin token, compared in constant time. Enforced: `src/lib/admin-token.ts` `verifyAdminApiToken`.
  - I7 Redirect targets that pass this check are local paths. Enforced: `src/lib/safe-redirect-path.ts` `isSafeRedirectPath`.
- sinks: service role database client, session cookies, account deletion and export

### S2 Agent chat, run API and customer content

- paths: `src/app/api/chat/route.ts`, `src/app/api/chat/compact/**`, `src/app/api/chat/files/**`, `src/app/api/chat/title/**`, `src/app/api/agent/**`, `src/app/api/v1/**`, `src/app/api/agents/**`, `src/app/api/transcribe/**`, `src/app/api/business-brain/**`, `src/lib/core/rag-store.ts`, `src/lib/memory/**`
- reached by: P1, P2, P4, P5
- input: messages, attachments, approval tokens, documents, memory requests, agent identifiers
- invariants:
  - I8 The tenant of a run is the session account, not a value from the body. Enforced: `src/app/api/agent/run/route.ts` `getSessionUser`; `src/app/api/chat/route.ts` `getSessionUser`.
  - I9 An agent key runs only the agent it was made for. Enforced: `src/app/api/v1/run/route.ts` `scopeAgent`.
  - I10 Document retrieval is limited to one tenant and one agent. Enforced: `src/lib/core/rag-store.ts` `retrieveWithStore`.
  - I11 The memory API needs an owned agent and refuses the memory of another account. Enforced: `src/lib/memory/api.ts` `authorizeMemoryRequest`.
  - I12 Usage limits are checked before a run. Enforced: `src/app/api/agent/run/route.ts` `assertRunAllowed`; `src/lib/billing/free-usage.ts` `checkFreeUsage`.
- sinks: model providers, tool execution (S3), tenant database, vector search

### S3 Tool execution and approvals

- paths: `src/lib/agents/**`, `src/lib/integrations/**`, `src/lib/google/**`
- reached by: P2, P3, P4
- input: tool names and arguments written by the model, provider responses, approval decisions
- invariants:
  - I13 Listed high-impact tools pause for approval in chat. Enforced: `src/lib/agents/tool-confirmation.ts` `toolRequiresConfirmation`.
  - I14 An approval token is signed, expires after five minutes, and carries the tenant, agent and exact tool input. Enforced: `src/lib/agents/tool-confirmation.ts` `verifyApprovalToken`.
  - I15 Tools with side effects default to approval in background runs. Enforced: `src/lib/agents/autonomy.ts` `defaultLevelForTool`.
  - I16 Outbound requests through this helper refuse private addresses at connection time. Enforced: `src/lib/integrations/public-fetch.ts` `publicFetch`.
  - I17 A customer-supplied store address is https, on port 443, and not internal. Enforced: `src/lib/integrations/safe-url.ts` `normalizeTenantUrl`, `assertPublicHost`.
  - I16b Commands on a customer's own server run one at a time, each after an approval that shows the full command; the server key is pinned and private addresses are refused. Enforced: `src/app/api/chat/route.ts` `vps_exec`; `src/lib/vps/ssh.ts` `runOnVps`.
- sinks: third-party APIs with the customer's token, outgoing mail and messages, HTTP requests

### S4 Cloud sandbox

- paths: `src/app/api/sandbox/**`, `src/lib/sandbox/**`
- reached by: P2, P4
- input: commands, file paths, uploads, conversation identifiers
- invariants:
  - I18 Sandbox access needs a session and an active plan or administrator status. Enforced: `src/lib/sandbox/guard.ts` `requireSandbox`.
  - I19 The sandbox name is derived from the session account; a client cannot name another one. Enforced: `src/lib/sandbox/naming.ts` `sandboxNameFor`.
  - I20 File paths stay in the workspace folder. Enforced: `src/lib/sandbox/paths.ts` `resolveWorkspacePath`.
  - I21 No platform variables are passed to the sandbox at creation. Enforced: `src/lib/sandbox/runtime.ts` `openSandbox`.
- sinks: shell commands and network in an isolated virtual machine

### S5 Account connections (OAuth)

- paths: `src/app/api/integrations/**`, `src/app/api/connectors/**`, `src/app/api/auth/**`, `src/app/api/google/**`, `src/app/api/shopify/**`, `src/lib/connectors/**`, `src/lib/shopify/**`, `src/lib/core/token-vault.ts`
- reached by: P1, P3, P4
- input: provider names, shop domains, callback `state` and `code`
- invariants:
  - I22 Integration `state` is signed, expires, matches the browser cookie, and names the signed-in tenant. Enforced: `src/lib/integrations/state.ts` `verifyState`; `src/app/api/integrations/[provider]/callback/route.ts` `state_tenant_mismatch`.
  - I23 A Google callback counts only for the account that started it. Enforced: `src/app/api/auth/google/callback/route.ts` `getSessionUser`.
  - I24 Shopify callbacks need a valid provider signature. Enforced: `src/lib/shopify/oauth.ts` `verifyShopifyHmac`.
  - I25 Tokens are stored encrypted and authenticated; production refuses to run without a key. Enforced: `src/lib/connectors/crypto.ts` `decryptToken`; `src/lib/core/token-vault.ts` `SupabaseTokenVault`.
  - I26 Connector change and disconnect routes need a same-site origin. Enforced: `src/lib/connectors/csrf.ts` `checkCsrf`; `src/app/api/connectors/[provider]/route.ts` `PATCH`.
- sinks: token storage, provider token endpoints, redirects

### S6 Remote MCP servers

- paths: `src/app/api/mcp/**`, `src/lib/mcp/**`
- reached by: P3, P4
- input: server URLs, tool descriptions, tool results, redirects, callback parameters
- invariants:
  - I27 Server URLs are https and public, and every redirect is checked again. Enforced: `src/lib/mcp/security.ts` `validateMcpUrl`, `safeMcpFetch`.
  - I28 Authorization headers are dropped when a redirect changes origin. Enforced: `src/lib/mcp/security.ts` `safeMcpFetch`.
  - I29 Tool output is truncated and marked as untrusted data before it reaches the model. Enforced: `src/lib/mcp/security.ts` `wrapToolOutput`.
  - I30 The callback counts only for the account that started the connection. Enforced: `src/app/api/mcp/callback/route.ts` `verifyState`, `getSessionUser`.
- sinks: HTTP requests with the customer's token, model context

### S7 Background runs and scheduled jobs

- paths: `src/app/api/agents/worker/**`, `src/app/api/cron/**`, `src/app/api/billing/notify-expiring/**`, `src/lib/agents/background/**`, `vercel.json`
- reached by: P2, P4, P7
- input: job requests, stored instructions, watched mail
- invariants:
  - I31 The worker and mail jobs need the cron or admin secret. Enforced: `src/lib/admin-token.ts` `verifyCronOrAdminToken`.
  - I32 An approval is used by one resume only, for one run, tenant and tool. Enforced: `src/lib/agents/background/approvals.ts` `consumeApprovedApproval`.
  - I33 A customer decides only approvals of its own tenant. Enforced: `src/app/api/agents/approvals/[id]/route.ts` `PATCH`.
  - I34 Known secret patterns are masked in saved run steps. Enforced: `src/lib/agents/background/mask.ts` `maskJson`, `maskSecrets`.
- sinks: tool execution (S3), mail to customers, service role database client

### S8 Provider webhooks

- paths: `src/app/api/billing/webhook/**`, `src/app/api/billing/paypal/webhook/**`, `src/app/api/webhooks/**`, `src/app/api/shopify/webhooks/**`, `src/app/api/telegram/**`, `src/app/api/whatsapp/**`, `src/app/api/email/**`, `src/lib/paypal/**`, `src/lib/telegram/**`, `src/lib/stripe/**`
- reached by: P1, P2, P6
- input: raw bodies, signature headers, messages from chat users
- invariants:
  - I35 Stripe events need a valid signature. Enforced: `src/app/api/billing/webhook/route.ts` `constructEvent`.
  - I36 PayPal events are verified with PayPal before use. Enforced: `src/lib/paypal/client.ts` `verifyPayPalWebhook`.
  - I37 Shopify events are verified on the raw body, limited to allowed topics, and deduplicated. Enforced: `src/lib/shopify/compliance.ts` `receiveShopifyWebhook`.
  - I38 WhatsApp events need a valid Meta signature. Enforced: `src/app/api/whatsapp/webhook/route.ts` `isMetaSignatureValid`.
  - I39 Telegram updates need the webhook secret, and a chat is linked only with a signed, expiring token. Enforced: `src/lib/telegram/link.ts` `webhookSecretMatches`, `verifyLinkToken`.
- sinks: subscription state, shop data deletion, channel links, agent runs

### S9 Published sites, apps, shared chats and public pages

- paths: `src/app/api/sites/**`, `src/app/api/apps/**`, `src/app/api/chat/share/**`, `src/app/api/embed/**`, `src/app/chat/shared/**`, `src/app/a/**`, `src/lib/sites.ts`, `src/lib/site-visits.ts`, `src/lib/chat-share.ts`, `src/lib/chat-files.ts`, `src/lib/artifact-apps.ts`, `src/agent-front.ts`
- reached by: P1, P2, P4
- input: customer HTML, SVG and Markdown, share tokens, host names, widget settings
- invariants:
  - I40 A published site is served only on its own host under the sites domain. Enforced: `src/app/api/sites/serve/[slug]/route.ts` `siteLabelFromHost`.
  - I41 HTML with a password field is not published. Enforced: `src/lib/sites.ts` `hasPasswordField`.
  - I42 Generated HTML previews get a restrictive policy placed before the document. Enforced: `src/lib/chat-files.ts` `hardenHtmlDocument`.
  - I43 SVG is rebuilt from an allowlist. Enforced: `src/lib/chat-files.ts` `sanitizeSvg`.
  - I44 A shared chat is a snapshot behind a random token; only its owner can delete it. Enforced: `src/lib/chat-share.ts` `generateShareToken`; `src/app/api/chat/share/route.ts` `DELETE`.
- sinks: HTML responses, iframes, generated script for the embed widget

### S10 Checkout, plans and usage

- paths: `src/app/api/billing/**`, `src/app/api/checkout/**`, `src/app/api/cart/**`, `src/app/api/coupon/**`, `src/app/api/credit-ledger/**`, `src/lib/billing/**`, `src/lib/coupon-server.ts`
- reached by: P1, P4
- input: plan and agent identifiers, coupon codes, usage cookies
- invariants:
  - I45 Free usage of signed-in accounts is counted on the server. Enforced: `src/lib/billing/free-usage.ts` `checkFreeUsage`, `consumeFreeUsage`.
  - I46 Coupon use is counted on the server. Enforced: `src/lib/coupon-server.ts` `tryConsumeCoupon`.
- sinks: payment sessions, plan changes, credit counters

### S11 Command line and device login

- paths: `src/app/api/cli/**`, `src/lib/cli-auth.ts`, `cli/src/**`
- reached by: P1, P4
- input: login codes, device codes, port numbers, PKCE values
- invariants:
  - I47 The login code is signed, expires in two minutes, and needs the matching PKCE verifier. Enforced: `src/lib/cli-auth.ts` `verifyCliCode`, `verifyPkce`.
  - I48 The browser is sent back only to the local loopback address. Enforced: `src/app/api/cli/authorize/route.ts` `CALLBACK_HOST`.
  - I49 A device code is approved only with a valid session. Enforced: `src/app/api/cli/device/approve/route.ts` `getUser`.
- sinks: session tokens, credentials file on the customer's computer

### S12 Desktop app

- paths: `desktop/src/**`
- reached by: P2, P3, P4
- input: agent requests for files, commands, browser pages and local MCP servers; install links; apps by other customers
- invariants:
  - I50 The window has no Node access and runs isolated. Enforced: `desktop/src/main/index.ts` `contextIsolation`, `nodeIntegration`.
  - I51 File access stays in the linked folder, also through symbolic links. Enforced: `desktop/src/main/folder-fs.ts` `resolveInside`.
  - I52 Deny rules come first and critical actions always ask, also in the most permissive mode. Enforced: `desktop/src/main/policy.ts` `evaluate`.
  - I53 Full permissions for an app are possible only for its own author. Enforced: `desktop/src/main/artifact-policy.ts` `canGrant`, `sessionTier`.
  - I54 Saved variables are encrypted with the system key store. Enforced: `desktop/src/main/env-vault.ts` `safeStorage`.
- sinks: local terminal, file system, local processes, embedded browser

### S13 Browser extension and mobile app

- paths: `extension/**`, `mobile/lib/**`
- reached by: P2, P3, P4
- input: page content, extension messages, agent actions on pages
- invariants:
  - I55 Agent names and descriptions are escaped in the side panel. Enforced: `extension/sidepanel/sidepanel.js` `escapeHtml`.
  - I56 Mobile session tokens are kept in the system secure storage. Enforced: `mobile/lib/src/services/auth_service.dart` `FlutterSecureStorage`.
- sinks: actions in the customer's open pages, page DOM, session token

### S14 Skill packages, forms and downloads

- paths: `src/app/api/skills/**`, `src/app/api/plugins/**`, `src/app/api/contact/**`, `src/app/api/youtube/**`, `src/app/api/consent-log/**`, `src/lib/skills/**`, `src/lib/rate-limit.ts`
- reached by: P1, P4
- input: zip archives, Markdown, form fields, video links
- invariants:
  - I57 Archive paths, size and file types are checked before a skill is saved. Enforced: `src/lib/skills/unzip.ts` `readSkillZip`; `src/lib/skills/validate.ts` `validatePackagePath`.
  - I58 The contact form is limited per address. Enforced: `src/app/api/contact/route.ts` `rateLimit`.
  - I59 The video route contacts only listed hosts. Enforced: `src/app/api/youtube/route.ts` `YOUTUBE_HOSTS`.
- sinks: skill text in the model context, outgoing mail, HTTP requests

### S15 Release pipeline and database schema

- paths: `.github/workflows/**`, `supabase/**`, `next.config.ts`, `package.json`
- reached by: P1, P8
- input: pushed code, dependencies, SQL scripts run by an operator, direct database requests with the public key
- invariants:
  - I60 Connection, subscription and profile tables have row level security, and their full-access policies apply only to the service role. Enforced: `supabase/schema-rls-service-role-fix.sql` `service_role`.
  - I61 Shared chats, personal tokens and API keys have no public policy. Enforced: `supabase/schema-chat-sharing.sql` `shared_chats`; `supabase/schema-api-tokens.sql` `api_tokens`; `supabase/schema-api-keys.sql` `api_keys`.
- sinks: production deploy, published packages, signed desktop builds, database

## Global invariants

- G1 The service role key comes from a server-only variable, and without it the client is not created. Enforced: `src/lib/supabase/admin.ts` `createAdminClient`.
- G2 A tool failure returns a generic text to the model, not the internal error. Enforced: `src/lib/agents/tools.ts` `executeTool`.
