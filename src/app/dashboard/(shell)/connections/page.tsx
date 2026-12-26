import type { Metadata } from "next";

import DashboardShell from "@/components/DashboardShell";
import IntegrationsGrid from "@/components/IntegrationsGrid";
import ConnectAppsPanel from "@/components/ConnectAppsPanel";
import ShopifyStoresPanel from "@/components/ShopifyStoresPanel";
import VpsPanel from "@/components/VpsPanel";
import { accountIdentityFromUser } from "@/lib/account-identity";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSessionUser } from "@/lib/supabase/server";
import { resolveIsAdmin } from "@/lib/admin-access";
import { planByTier, tierFromPlanId } from "@/lib/billing/plan-change";
import { getTokenPoolsForUser } from "@/lib/billing/token-pool";
import { getShopifyConnection, listShopifyConnections } from "@/lib/shopify/connections";
import { getGoogleConnectionSummary } from "@/lib/google/connections";
import { describeMcpServers } from "@/lib/mcp/describe";
import { CONNECTABLE_INTEGRATIONS, BRAND_TO_PROVIDER } from "@/lib/integrations";
import { getLocale } from "@/lib/i18n/locale";
import { connectionsCopy } from "@/lib/i18n/connections";

/**
 * /dashboard/connections — la pagina unica delle connessioni.
 *
 * Riunisce le integrazioni native (tenant_integrations, Shopify, Google) e i
 * server MCP, che prima vivevano su /dashboard/integrations, /dashboard/apps
 * e /settings/connectors. Le vecchie rotte reindirizzano qui conservando i
 * parametri di ritorno dei flussi OAuth.
 */
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: connectionsCopy(locale).metaTitle };
}

type Row = {
  provider: string;
  status: string;
  external_account_id: string | null;
  metadata: Record<string, unknown> | null;
  updated_at: string;
  scope: string | null;
};

export default async function ConnectionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    integration?: string;
    app?: string;
    status?: string;
    reason?: string;
    q?: string;
  }>;
}) {
  const locale = await getLocale();
  const copy = connectionsCopy(locale);
  const sp = await searchParams;
  const user = await getSessionUser();
  const userId = user?.id ?? null;

  const db = createAdminClient();
  let rows: Row[] = [];
  if (db && userId) {
    const { data } = await db
      .from("tenant_integrations")
      .select("provider, status, external_account_id, metadata, updated_at, scope")
      .eq("tenant_id", userId);
    rows = (data as Row[] | null) ?? [];
  }

  const [shopifyConnections, googleConnection, servers] = userId
    ? await Promise.all([
        listShopifyConnections(userId).catch(() => []),
        getGoogleConnectionSummary(userId).catch(() => null),
        describeMcpServers(userId).catch(() => []),
      ])
    : [[], null, []];

  const shops = shopifyConnections.filter((c) => c.connected).map((c) => c.shopDomain);
  let stores: { active: string; canAdd: boolean } | null = null;
  if (user && shops.length > 0) {
    const [connection, pools, isAdmin] = await Promise.all([
      getShopifyConnection(user.id).catch(() => null),
      getTokenPoolsForUser(user.id),
      resolveIsAdmin(user),
    ]);
    const tier = tierFromPlanId(pools[0]?.planId);
    stores = {
      active: connection?.shopDomain ?? shops[0],
      canAdd: isAdmin || (tier !== null && planByTier(tier).stores === "unlimited"),
    };
  }

  // Contiamo le CARD connesse, non le righe: le app Microsoft condividono
  // una sola connessione `microsoft`.
  const connectedProviders = new Set(
    rows.filter((r) => r.status === "connected").map((r) => r.provider),
  );
  const availableApps = CONNECTABLE_INTEGRATIONS.filter((a) => a.available);
  const connectedCount = availableApps.filter((a) => {
    const p = BRAND_TO_PROVIDER[a.brand];
    if (p) return connectedProviders.has(p);
    if (a.brand === "shopify") return shopifyConnections.some((c) => c.connected);
    if (a.brand === "gmail" || a.brand === "googlecalendar") return !!googleConnection?.connected;
    return false;
  }).length;
  const total = availableApps.length;
  const progressText =
    connectedCount === 0
      ? copy.progressNone
      : connectedCount < total
        ? copy.progressSome
            .replace("{connected}", String(connectedCount))
            .replace("{total}", String(total))
        : copy.progressAll;

  const vps = rows.find((r) => r.provider === "vps" && r.status === "connected");

  // Esito di un flusso di connessione: le integrazioni native tornano con
  // `integration`, i server MCP con `app`.
  const statusSubject = sp.integration ?? sp.app;
  const status = sp.status;
  const statusText =
    status === "connected"
      ? copy.statusConnected
      : status === "disconnected"
        ? copy.statusDisconnected
        : status === "pending"
          ? copy.statusPending
          : status
            ? `${copy.statusError}${sp.reason ? ` (${sp.reason})` : ""}`
            : null;
  const initialQuery = (sp.q ?? (sp.status ? "" : sp.app) ?? "").slice(0, 60);

  return (
    <DashboardShell email={user?.email ?? ""} account={accountIdentityFromUser(user)}>
      <section className="px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)]">
          <header className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">{copy.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--ink-muted)]">{copy.subtitle}</p>
            <nav className="mt-4 flex flex-wrap gap-2 text-xs font-semibold" aria-label={copy.title}>
              <a
                href="#apps"
                className="o3d-button o3d-button--white o3d-button--sm inline-flex items-center justify-center rounded-full px-3 py-1.5 font-semibold"
              >
                {copy.jumpApps}
              </a>
              <a
                href="#mcp"
                className="o3d-button o3d-button--white o3d-button--sm inline-flex items-center justify-center rounded-full px-3 py-1.5 font-semibold"
              >
                {copy.jumpMcp}
                {servers.length > 0 ? ` · ${servers.length}` : ""}
              </a>
              <a
                href="#vps"
                className="o3d-button o3d-button--white o3d-button--sm inline-flex items-center justify-center rounded-full px-3 py-1.5 font-semibold"
              >
                {copy.vps.title}
              </a>
            </nav>
          </header>

          {statusText && (
            <div
              role="status"
              className={`mb-6 rounded-lg border px-4 py-3 text-sm ${
                status === "connected"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : status === "disconnected"
                    ? "border-line surface-tint text-[var(--ink-quiet)]"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-300"
              }`}
            >
              {statusSubject ? `${statusSubject}: ` : ""}
              {statusText}
            </div>
          )}

          <section id="apps" aria-labelledby="apps-title" className="scroll-mt-24">
            <h2 id="apps-title" className="text-xl font-bold tracking-tight text-[var(--ink)]">
              {copy.appsTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">{copy.appsSubtitle}</p>
            <div className="mb-6 mt-4 flex items-center gap-3 rounded-xl border border-line surface-tint-faint px-4 py-3">
              <div className="hidden h-2 flex-1 overflow-hidden rounded-full surface-tint-soft sm:block">
                <div
                  className="h-full origin-left bg-emerald-500 transition-transform duration-300"
                  style={{ transform: `scaleX(${total ? Math.min(1, connectedCount / total) : 0})` }}
                />
              </div>
              <p className="text-sm font-semibold text-[var(--ink)]">{progressText}</p>
              <span className="shrink-0 rounded-full surface-tint-soft px-2.5 py-1 text-xs font-bold text-[var(--ink)]">
                {connectedCount}/{total}
              </span>
            </div>
            {stores && <ShopifyStoresPanel shops={shops} active={stores.active} canAdd={stores.canAdd} />}
            <IntegrationsGrid
              rows={rows}
              shopifyConnections={shopifyConnections}
              googleConnection={googleConnection}
              initialQuery={initialQuery}
            />
          </section>

          <section id="mcp" aria-labelledby="mcp-title" className="mt-16 scroll-mt-24 border-t border-line-hair pt-12">
            <h2 id="mcp-title" className="text-xl font-bold tracking-tight text-[var(--ink)]">
              {copy.mcpTitle}
            </h2>
            <p className="mb-6 mt-1 text-sm text-[var(--ink-muted)]">{copy.mcpSubtitle}</p>
            <ConnectAppsPanel servers={servers} locale={locale} />
          </section>

          <section id="vps" aria-labelledby="vps-title" className="mt-16 scroll-mt-24 border-t border-line-hair pt-12">
            <h2 id="vps-title" className="text-xl font-bold tracking-tight text-[var(--ink)]">
              {copy.vps.title}
            </h2>
            <p className="mb-6 mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">{copy.vps.subtitle}</p>
            <VpsPanel
              copy={copy.vps}
              server={vps?.external_account_id ?? null}
              fingerprint={typeof vps?.metadata?.fingerprint === "string" ? vps.metadata.fingerprint : null}
            />
          </section>
        </div>
      </section>
    </DashboardShell>
  );
}
