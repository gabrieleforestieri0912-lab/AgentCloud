// Demo data for a fictional shop ("Atelier Lume"). Mutable: the recorder can
// flip state mid-video through POST /__state on the mock server.
const now = Math.floor(Date.now() / 1000);
const UID = "11111111-1111-4111-8111-111111111111";
const USER = {
  id: UID, aud: "authenticated", role: "authenticated",
  email: "giulia@atelierlume.it", email_confirmed_at: "2026-11-02T09:00:00Z",
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: { full_name: "Giulia Ferri", name: "Giulia Ferri" },
  created_at: "2026-11-02T09:00:00Z", updated_at: "2026-12-14T09:00:00Z",
};
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const ACCESS = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: UID, role: "authenticated", aud: "authenticated", exp: now + 86400 * 30, email: USER.email })}.sig`;
const SESSION = { access_token: ACCESS, token_type: "bearer", expires_in: 86400 * 30, expires_at: now + 86400 * 30, refresh_token: "demo-refresh", user: USER };

const iso = (msAgo) => new Date(Date.now() - msAgo).toISOString();
const H = 3600e3, D = 24 * H;
const AGENTS = ["shopify-agent", "order-shipping-manager", "cart-recovery-agent", "support-agent"];

// ~6 runs a day since the 1st of the month, deterministic.
const runs = [];
let seed = 7;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(8, 0, 0, 0);
// Busier mid-week, quieter on Sunday: the bar chart should not look flat.
const PER_DAY = [3, 9, 12, 10, 14, 8, 6];
for (let day = new Date(monthStart); day.getTime() < Date.now(); day.setDate(day.getDate() + 1)) {
  const n = Math.round(PER_DAY[day.getDay()] * (0.6 + day.getDate() / 18)) + Math.floor(rnd() * 3);
  for (let i = 0; i < n; i++) {
    const t = day.getTime() + (i / n) * 12 * H + rnd() * H;
    if (t > Date.now() - H) break;
    runs.push({
      id: `run-${runs.length}`, user_id: UID, agent_slug: AGENTS[Math.floor(rnd() * AGENTS.length)],
      status: "completed", tool_calls: 1 + Math.floor(rnd() * 4),
      input_tokens: 1200 + Math.floor(rnd() * 2600), output_tokens: 300 + Math.floor(rnd() * 600),
      started_at: new Date(t).toISOString(), errore: null, schedule_id: null, trigger: "manual",
    });
  }
}

// Sessions of the scheduled actions (newest first: the mock does not sort).
const SESSIONS = [
  ["s2", "cart-recovery-agent", 1, "succeeded", 48],
  ["s3", "order-shipping-manager", 1, "succeeded", 31],
  ["s1", "shopify-agent", 1, "succeeded", 74],
  ["s2", "cart-recovery-agent", 2, "succeeded", 52],
  ["s3", "order-shipping-manager", 2, "succeeded", 34],
  ["s2", "cart-recovery-agent", 3, "succeeded", 45],
  ["s3", "order-shipping-manager", 3, "succeeded", 29],
  ["s1", "shopify-agent", 8, "succeeded", 81],
];
runs.unshift(...SESSIONS.map(([schedule_id, agent_slug, daysAgo, status, secs], i) => {
  const start = Date.now() - daysAgo * D - (i % 3) * H;
  return {
    id: `run-s${i}`, user_id: UID, agent_slug, schedule_id, trigger: i === 3 ? "manual" : "schedule",
    status, tool_calls: 3, input_tokens: 2400, output_tokens: 520, errore: status === "failed" ? "timeout" : null,
    started_at: new Date(start).toISOString(), finished_at: new Date(start + secs * 1000).toISOString(),
  };
}));

const STATE = {
  connected: { shopify: true, google: true, slack: true },
};

const TABLES = {
  get profiles() {
    return [{
      id: UID, role: "user", created_at: "2026-11-02T09:00:00Z",
      has_seen_chat_onboarding: true, has_seen_dashboard_onboarding: true,
      auth_method_completed: true, onboarding_decided: true,
      onboarding_completed_at: "2026-11-02T09:10:00Z", onboarding_skipped: false,
      full_name: "Giulia Ferri",
    }];
  },
  get user_agents() { return STATE.connected.owned === false ? [] : OWNED; },
  __unused: null,
};
const OWNED_SRC = {
  user_agents: AGENTS.map((slug, i) => ({
    user_id: UID, agent_slug: slug, status: "active", config: {},
    activated_at: iso((30 - i * 6) * D), current_period_end: iso(-20 * D),
    stripe_subscription_id: `sub_demo_${i}`, stripe_customer_id: "cus_demo",
  })),
};
const OWNED = OWNED_SRC.user_agents;
Object.defineProperties(TABLES, Object.getOwnPropertyDescriptors({
  agent_runs: runs,
  get shopify_connections() {
    return STATE.connected.shopify
      ? [{ user_id: UID, shop_domain: "atelier-lume.myshopify.com", scope: "read_products,write_orders", access_token: "x", installed_at: iso(28 * D), uninstalled_at: null }]
      : [];
  },
  get google_connections() {
    return STATE.connected.google
      ? [{ user_id: UID, google_email: "giulia@atelierlume.it", scopes: ["gmail.modify", "calendar"], access_token: "x", refresh_token: "x", expires_at: iso(-D), connected_at: iso(27 * D) }]
      : [];
  },
  get tenant_integrations() {
    return STATE.connected.slack
      ? [{ tenant_id: UID, provider: "slack", status: "connected", external_account_id: "T0DEMO", metadata: { team_name: "Atelier Lume" }, updated_at: iso(20 * D), scope: "chat:write" }]
      : [];
  },
  get agent_schedules() { const en = STATE.locale === "en"; return SCHEDULES.map((r) => ({ ...r, name: en ? r.name_en : r.name })); },
  __s: [
    { id: "s1", tenant_id: UID, name: "Report vendite del lunedì", name_en: "Monday sales report", agent_slug: "shopify-agent", status: "active", next_run_at: "2026-12-21T07:00:00Z", consecutive_failures: 0, cron: "0 8 * * 1", timezone: "Europe/Rome", last_run_at: "2026-12-14T07:00:00Z", instructions: "Riepilogo vendite settimanali", created_at: iso(20 * D) },
    { id: "s2", tenant_id: UID, name: "Recupero carrelli abbandonati", name_en: "Abandoned cart recovery", agent_slug: "cart-recovery-agent", status: "active", next_run_at: "2026-12-15T17:00:00Z", consecutive_failures: 0, cron: "0 18 * * *", timezone: "Europe/Rome", last_run_at: "2026-12-14T17:00:00Z", instructions: "Email ai carrelli abbandonati", created_at: iso(18 * D) },
    { id: "s3", tenant_id: UID, name: "Controllo spedizioni in ritardo", name_en: "Late shipment check", agent_slug: "order-shipping-manager", status: "active", next_run_at: "2026-12-15T08:00:00Z", consecutive_failures: 0, cron: "0 9 * * *", timezone: "Europe/Rome", last_run_at: "2026-12-14T08:00:00Z", instructions: "Segnala ordini fermi", created_at: iso(16 * D) },
  ],
  cart_recoveries: [
    { tenant_id: UID, recovered_at: iso(3 * D), order_total: 118, currency: "EUR", sent_at: iso(4 * D) },
    { tenant_id: UID, recovered_at: iso(6 * D), order_total: 59, currency: "EUR", sent_at: iso(7 * D) },
    { tenant_id: UID, recovered_at: iso(9 * D), order_total: 83, currency: "EUR", sent_at: iso(9 * D) },
    { tenant_id: UID, recovered_at: null, order_total: 42, currency: "EUR", sent_at: iso(1 * D) },
  ],
}));
TABLES.user_preferences = [
  { user_id: UID, key: "agentcloud_dashboard_sections", value: "stats,charts,budget,agents,-skills" },
];
const SCHEDULES = TABLES.__s;
const RPC = {};
module.exports = { USER, SESSION, TABLES, RPC, STATE };
