// Demo data for a fictional business ("Studio Ferri", consulting and training). Mutable: the recorder can
// flip state mid-video through POST /__state on the mock server.
const now = Math.floor(Date.now() / 1000);
const UID = "11111111-1111-4111-8111-111111111111";
const USER = {
  id: UID, aud: "authenticated", role: "authenticated",
  email: "giulia@studioferri.it", email_confirmed_at: "2026-11-02T09:00:00Z",
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: { full_name: "Giulia Ferri", name: "Giulia Ferri" },
  created_at: "2026-11-02T09:00:00Z", updated_at: "2026-12-14T09:00:00Z",
};
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const ACCESS = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: UID, role: "authenticated", aud: "authenticated", exp: now + 86400 * 30, email: USER.email })}.sig`;
const SESSION = { access_token: ACCESS, token_type: "bearer", expires_in: 86400 * 30, expires_at: now + 86400 * 30, refresh_token: "demo-refresh", user: USER };

const iso = (msAgo) => new Date(Date.now() - msAgo).toISOString();
const H = 3600e3, D = 24 * H;
// Prossima (o ultima) volta che scatta un'ora UTC: le date delle automazioni non invecchiano.
const at = (hour, minute, dir) => {
  const d = new Date(); d.setUTCHours(hour, minute, 0, 0);
  while (dir > 0 ? d <= new Date() : d >= new Date()) d.setUTCDate(d.getUTCDate() + dir);
  return d.toISOString();
};
const AGENTS = ["support-agent", "lead-capture", "calendar-booking", "quote-agent"];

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
      input_tokens: 500 + Math.floor(rnd() * 1100), output_tokens: 150 + Math.floor(rnd() * 250),
      started_at: new Date(t).toISOString(), errore: null, schedule_id: null, trigger: "manual",
    });
  }
}

// Sessions of the scheduled actions (newest first: the mock does not sort).
const SESSIONS = [
  ["s2", "lead-capture", 1, "succeeded", 48],
  ["s3", "calendar-booking", 1, "succeeded", 31],
  ["s1", "support-agent", 1, "succeeded", 74],
  ["s2", "lead-capture", 2, "succeeded", 52],
  ["s3", "calendar-booking", 2, "succeeded", 34],
  ["s2", "lead-capture", 3, "succeeded", 45],
  ["s3", "calendar-booking", 3, "succeeded", 29],
  ["s1", "support-agent", 8, "succeeded", 81],
];
runs.unshift(...SESSIONS.map(([schedule_id, agent_slug, daysAgo, status, secs], i) => {
  const start = Date.now() - daysAgo * D - (i % 3) * H;
  return {
    id: `run-s${i}`, user_id: UID, agent_slug, schedule_id, trigger: i === 3 ? "manual" : "schedule",
    status, tool_calls: 3, input_tokens: 2400, output_tokens: 520, errore: status === "failed" ? "timeout" : null,
    started_at: new Date(start).toISOString(), finished_at: new Date(start + secs * 1000).toISOString(),
  };
}));

// Visits to the business' published site: two weeks, slightly growing.
const CITIES = [["Milano", "IT", 45.46, 9.19], ["Milano", "IT", 45.46, 9.19], ["Roma", "IT", 41.9, 12.5], ["Torino", "IT", 45.07, 7.69], ["Bologna", "IT", 44.49, 11.34], ["Lugano", "CH", 46.0, 8.95], ["Paris", "FR", 48.86, 2.35], ["London", "GB", 51.51, -0.13]];
const PATHS = ["/", "/", "/corsi", "/consulenza", "/contatti"];
const SOURCES = ["Google", "Google", "Instagram", "direct"];
const site_visits = [];
for (let d = 14; d >= 0; d--) {
  const n = Math.round((34 + (14 - d) * 2.4) * (0.85 + rnd() * 0.3));
  for (let i = 0; i < n; i++) {
    const [city, country, lat, lon] = CITIES[Math.floor(rnd() * CITIES.length)];
    site_visits.push({
      id: `v${site_visits.length}`, user_id: UID, slug: "studio-ferri", at: iso(d * D + rnd() * 20 * H), path: PATHS[Math.floor(rnd() * PATHS.length)],
      source: SOURCES[Math.floor(rnd() * SOURCES.length)], country, city, lat, lon, device: rnd() < 0.64 ? "mobile" : "desktop", visitor: `p${Math.floor(rnd() * 400)}`,
    });
  }
}
site_visits.sort((a, b) => (a.at < b.at ? 1 : -1));

const STATE = {
  connected: { shopify: false, google: true, slack: true },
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
  published_sites: [{ user_id: UID, slug: "studio-ferri", title: "Studio Ferri", updated_at: iso(3 * D) }],
  // Three people on the site right now (the live counter looks at the last 5 minutes).
  get site_visits() { return [1, 2, 3].map((i) => ({ ...site_visits[i], id: `live${i}`, visitor: `live${i}`, at: iso(i * 40e3) })).concat(site_visits); },
  get shopify_connections() {
    return STATE.connected.shopify
      ? [{ user_id: UID, shop_domain: "studio-ferri.myshopify.com", scope: "read_products,write_orders", access_token: "x", installed_at: iso(28 * D), uninstalled_at: null }]
      : [];
  },
  get google_connections() {
    return STATE.connected.google
      ? [{ user_id: UID, google_email: "giulia@studioferri.it", scopes: ["gmail.modify", "calendar"], access_token: "x", refresh_token: "x", expires_at: iso(-D), connected_at: iso(27 * D) }]
      : [];
  },
  get tenant_integrations() {
    return STATE.connected.slack
      ? [{ tenant_id: UID, provider: "slack", status: "connected", external_account_id: "T0DEMO", metadata: { team_name: "Studio Ferri" }, updated_at: iso(20 * D), scope: "chat:write" }]
      : [];
  },
  get agent_schedules() { const en = STATE.locale === "en"; return SCHEDULES.map((r) => ({ ...r, name: en ? r.name_en : r.name })); },
  __s: [
    { id: "s1", tenant_id: UID, name: "Riepilogo email del mattino", name_en: "Morning email summary", agent_slug: "support-agent", status: "active", next_run_at: at(7, 30, 1), consecutive_failures: 0, cron: "30 8 * * 1-5", timezone: "Europe/Rome", last_run_at: at(7, 30, -1), instructions: "Riassumi le email dei clienti e prepara le risposte", created_at: iso(20 * D) },
    { id: "s2", tenant_id: UID, name: "Follow-up dei nuovi contatti", name_en: "New leads follow-up", agent_slug: "lead-capture", status: "active", next_run_at: at(16, 0, 1), consecutive_failures: 0, cron: "0 17 * * *", timezone: "Europe/Rome", last_run_at: at(16, 0, -1), instructions: "Scrivi ai contatti arrivati dal sito", created_at: iso(18 * D) },
    { id: "s3", tenant_id: UID, name: "Promemoria appuntamenti di domani", name_en: "Reminders for tomorrow's appointments", agent_slug: "calendar-booking", status: "active", next_run_at: at(17, 0, 1), consecutive_failures: 0, cron: "0 18 * * *", timezone: "Europe/Rome", last_run_at: at(17, 0, -1), instructions: "Manda il promemoria a chi ha un appuntamento domani", created_at: iso(16 * D) },
  ],
  // L'attività mostrata in alto a sinistra nella dashboard.
  business_brains: [{ tenant_id: UID, project_id: "default", brand_name: "Studio Ferri", extra: { website: "https://studioferri.it" }, created_at: iso(30 * D), updated_at: iso(D) }],
  cart_recoveries: [],
}));
TABLES.user_preferences = [
  { user_id: UID, key: "agentcloud_dashboard_sections", value: "stats,charts,budget,agents,-skills" },
];
const SCHEDULES = TABLES.__s;
const RPC = {};
module.exports = { USER, SESSION, TABLES, RPC, STATE };
