"use client";

import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Plug,
  Rocket,
  Settings2,
  Zap,
  Shield,
  User,
  Volume2,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AgentIcon from "@/components/AgentIcon";
import { useLanguage } from "@/components/LanguageProvider";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { getAgentBySlug, localizeAgent, type Agent } from "@/lib/agents";
import { COUPON_CODE } from "@/lib/coupon";
import { getSiteUrl } from "@/lib/site-url";
import { t } from "@/lib/i18n/dictionaries";
import { readableConnectReason } from "@/lib/connect-errors";
import { resolveShopDomain } from "@/lib/shopify-input";
import { isIntegrationAvailable } from "@/lib/integrations";
import type { DeployConnections } from "./page";

const NO_CONNECTIONS: DeployConnections = {
  shopifyConnected: false,
  shopifyShops: [],
  googleConnected: false,
  googleEmail: null,
  genericConnected: {},
  genericMeta: {},
};

/**
 * Client del form di deploy: configura l'agente (impostazioni, connessioni,
 * consenso) e offre le due opzioni di consegna (link diretto / embed).
 * Gestisce anche l'esito OAuth appena concluso (?shopify= / ?google= / ?integration=).
 *
 * Quale connettore OAuth reale corrisponde a un'etichetta di integrazione:
 *   "shopify" → OAuth Shopify (serve prima il dominio del negozio)
 *   "google"  → OAuth Google (Gmail + Calendar)
 *   "notion" | "slack" | "hubspot" | "google_sheets" | "google_drive" | "github" | "clickup" | "asana" | "airtable" | "trello" | "woocommerce" | "mailchimp" | "microsoft" | "microsoft_outlook" | "google_docs" | "google_forms" | "google_analytics" → OAuth generico
 *               via /api/integrations/[provider]/authorize (stessa tabella usata
 *               dalla pagina /dashboard/integrations — single source of truth).
 *   null      → nessun connettore attivo
 */
type ConnectorKind = "shopify" | "google" | "notion" | "slack" | "hubspot" | "google_sheets" | "google_drive" | "github" | "clickup" | "asana" | "airtable" | "trello" | "woocommerce" | "mailchimp" | "microsoft" | "microsoft_outlook" | "google_docs" | "google_forms" | "google_analytics" | null;

function genericProviderForIntegration(integration: string): Exclude<ConnectorKind, "shopify" | "google" | null> | null {
  const k = integration.toLowerCase();
  if (k === "notion" || k.includes("notion")) return "notion";
  if (k === "slack" || k.includes("slack")) return "slack";
  if (k === "hubspot" || k.includes("hubspot")) return "hubspot";
  if (k === "google sheets" || k === "googlesheets" || k.includes("sheets")) return "google_sheets";
  if (k.includes("drive")) return "google_drive";
  if (k.includes("airtable")) return "airtable";
  if (k.includes("trello")) return "trello";
  if (k.includes("woocommerce")) return "woocommerce";
  if (k.includes("mailchimp")) return "mailchimp";
  if (k === "github" || k.includes("github")) return "github";
  if (k === "clickup" || k.includes("clickup")) return "clickup";
  if (k === "asana" || k.includes("asana")) return "asana";
  // Microsoft 365 (file) e Outlook (mail/calendario): connessioni separate.
  if (k.includes("outlook")) return "microsoft_outlook";
  if (k.includes("microsoft") || k.includes("word") || k.includes("excel") || k.includes("powerpoint") || k.includes("onenote")) return "microsoft";
  // Google Docs/Forms/Analytics: provider generici dedicati (non il login Google legacy).
  if (k.includes("docs")) return "google_docs";
  if (k.includes("forms")) return "google_forms";
  if (k.includes("analytics")) return "google_analytics";
  return null;
}

function integrationKind(integration: string): ConnectorKind {
  const key = integration.toLowerCase();
  if (key.includes("shopify")) return "shopify";
  // Google legacy (Gmail/Calendar) — resta su /api/auth/google/connect per retrocompatibilità
  if (key === "gmail" || key === "google calendar" || key === "calendar") return "google";
  const generic = genericProviderForIntegration(integration);
  if (generic) return generic;
  // Google Sheets come generico ha precedenza sul legacy google
  if (key.includes("google")) return "google";
  return null;
}

export default function DeployAgentClient({
  slug,
  marketplaceAgents,
  connections = NO_CONNECTIONS,
}: {
  slug: string;
  /** Lista agenti della navbar risolta lato server (catalogo COMPLETO per chi ha il codice). */
  marketplaceAgents?: Agent[];
  /** Stato reale delle connessioni per utente (lato server), per i badge attivi. */
  connections?: DeployConnections;
}) {
  const { dict, locale } = useLanguage();
  const { isAdmin } = useIsAdmin();
  const router = useRouter();
  const rawAgent = getAgentBySlug(slug);
  const agent = rawAgent ? localizeAgent(rawAgent, locale) : undefined;
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  // Integrazione che in questo momento mostra il form Shopify inline.
  const [connectingIntegration, setConnectingIntegration] = useState<
    string | null
  >(null);
  const [shopDomain, setShopDomain] = useState("");
  const [shopDomainError, setShopDomainError] = useState(false);
  // Esito di un round-trip OAuth appena concluso (?shopify= / ?google=),
  // mostrato inline su questa pagina invece di rimbalzare alla dashboard.
  const [banner, setBanner] = useState<{
    kind: "ok" | "err";
    msg: string;
  } | null>(null);

  useEffect(() => {
    // Legge l'esito OAuth (?shopify=/ ?google=) al mount e lo rimuove
    // dall'URL così il banner appare una sola volta. La lettura avviene in un
    // microtask (stesso schema usato per origin più sotto) per non aggiornare
    // lo stato in modo sincrono dentro l'effect
    // (react-hooks/set-state-in-effect).
    queueMicrotask(() => {
      const params = new URLSearchParams(window.location.search);
      const parseOutcome = (
        key: string,
        successLabel: string,
      ): { kind: "ok" | "err"; msg: string } | null => {
        const val = params.get(key);
        if (val === "connected") return { kind: "ok", msg: successLabel };
        if (val === "error") {
          return {
            kind: "err",
            msg: t(dict.common.connectFailed, {
              reason: readableConnectReason(params.get("reason"), locale),
            }),
          };
        }
        return null;
      };
      // Generic integrations use ?integration=<provider>&status=connected|error&reason=...
      const integration = params.get("integration");
      const status = params.get("status");
      if (integration && status) {
        if (status === "connected") {
          setBanner({ kind: "ok", msg: `${integration}: ${dict.common.connectSuccess}` });
        } else if (status === "error" || status === "disconnected") {
          const reason = params.get("reason");
          setBanner({
            kind: status === "disconnected" ? "ok" : "err",
            msg: reason ? `${integration}: ${readableConnectReason(reason, locale)}` : `${integration}: ${status}`,
          });
        }
        const url = new URL(window.location.href);
        url.searchParams.delete("integration");
        url.searchParams.delete("status");
        url.searchParams.delete("reason");
        window.history.replaceState({}, "", url.pathname + url.search);
      } else {
        const outcome =
          parseOutcome("shopify", dict.common.connectSuccess) ??
          parseOutcome("google", dict.common.connectSuccess);
        if (outcome) {
          setBanner(outcome);
          window.history.replaceState({}, "", window.location.pathname);
        }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const steps = dict.deploy.steps;

  // window.location.origin è noto solo lato client — ci si sottoscrive
  // direttamente (useSyncExternalStore) invece di usare setState-in-effect.
  const origin = useSyncExternalStore(
    subscribeToLocation,
    getWindowOrigin,
    getServerOrigin,
  );

  if (!agent) notFound();

  /**
   * Cosa succede quando l'utente clicca "Connetti" su uno strumento:
   *  - Shopify → apre inline il form per il dominio del negozio, poi OAuth
   *    (/api/shopify/install?shop=<dominio>)
   *  - Strumenti Google (Gmail, Google Calendar, ...) → consenso OAuth Google
   *    (/api/auth/google/connect)
   *  - Qualsiasi altro strumento → apre la chat live dell'agente, dove si può
   *    provare l'agente e usare gli strumenti disponibili.
   */
  const startConnect = (integration: string) => {
    const kind = integrationKind(integration);
    const genericProvider = kind && ["notion", "slack", "hubspot", "google_sheets", "google_drive", "github", "clickup", "asana", "airtable", "trello", "woocommerce", "mailchimp", "microsoft", "microsoft_outlook", "google_docs", "google_forms", "google_analytics"].includes(kind) ? (kind as string) : null;
    const isConnected =
      (kind === "shopify" && connections.shopifyConnected) ||
      (kind === "google" && connections.googleConnected) ||
      (genericProvider && !!(connections.genericConnected as Record<string, boolean>)[genericProvider]);
    // Già connesso → gestisci dalla pagina integrazioni (single source of truth).
    if (isConnected) {
      router.push("/dashboard/integrations");
      return;
    }
    if (kind === "shopify") {
      setShopDomain("");
      setShopDomainError(false);
      setConnectingIntegration((cur) =>
        cur === integration ? null : integration,
      );
      return;
    }
    if (kind === "google") {
      const returnTo = encodeURIComponent(
        window.location.pathname + window.location.search,
      );
      window.location.assign(`/api/auth/google/connect?returnTo=${returnTo}`);
      return;
    }
    if (genericProvider) {
      const returnTo = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.assign(`/api/integrations/${genericProvider}/authorize?returnTo=${returnTo}`);
      return;
    }
    router.push(`/chat?agent=${agent.slug}`);
  };

  const connectShopify = (domain: string) => {
    // Accetta nome negozio, dominio nudo o URL completo; la validazione
    // rigorosa resta lato server (normalizeShop in lib/shopify/oauth).
    const s = resolveShopDomain(domain);
    if (!s) {
      setShopDomainError(true);
      return;
    }
    const u = new URL("/api/shopify/install", window.location.origin);
    u.searchParams.set("shop", s);
    u.searchParams.set("returnTo", window.location.pathname + window.location.search);
    window.location.assign(u.toString());
  };

  return (
    <main className="min-h-dvh bg-neutral-950">
      <Navbar marketplaceAgents={marketplaceAgents} />

      <section className="px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            href={`/agents/${agent.slug}`}
            className="group mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-neutral-900/60 px-4 py-2 text-sm font-bold text-neutral-400 backdrop-blur transition-colors hover:border-white/20 hover:text-white"
          >
            <ArrowLeft
              size={16}
              className="transition-transform group-hover:-translate-x-0.5"
            />
            {dict.deploy.backToAgent}
          </Link>

          {/* Card di intestazione dell'agente */}
          <div className="mb-8 overflow-hidden rounded-2xl border border-white/5 bg-neutral-900 shadow-sm">
            <div className="border-b border-white/5 bg-linear-to-r from-neutral-900 to-neutral-950 px-6 py-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${agent.accent} shadow-lg shadow-black/20`}
                  >
                    <AgentIcon
                      icon={agent.icon}
                      brand={agent.brand}
                      size={22}
                      className="text-white"
                    />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                      {t(dict.deploy.configureTitle, { name: agent.shortName })}
                    </h1>
                    <p className="mt-0.5 text-sm font-semibold text-neutral-400">
                      {agent.description}
                    </p>
                  </div>
                </div>

                {/* Indicatore dei passaggi */}
                <div className="flex items-center gap-2">
                  {steps.map((step, index) => (
                    <div key={step} className="flex items-center gap-2">
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all ${
                          index === 0
                            ? "bg-brand-500 text-white shadow-sm shadow-brand-500/20"
                            : "bg-neutral-800 text-neutral-500"
                        }`}
                      >
                        {index === 0 ? <Settings2 size={13} /> : index + 1}
                      </div>
                      <span
                        className={`hidden text-sm font-semibold md:block ${
                          index === 0 ? "text-brand-400" : "text-neutral-500"
                        }`}
                      >
                        {step}
                      </span>
                      {index < steps.length - 1 && (
                        <ChevronRight size={14} className="text-neutral-700" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {banner && (
            <div
              className={`mb-8 rounded-xl border px-4 py-3 text-sm font-semibold ${
                banner.kind === "ok"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-red-500/30 bg-red-500/10 text-red-300"
              }`}
            >
              {banner.msg}
            </div>
          )}

          {/* minmax(0,1fr): senza, il min-content della traccia 1fr (parole
              lunghe, input) causava ~8px di overflow orizzontale su schermi 320px. */}
          <div className="grid gap-8 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_380px]">
            {/* Colonna principale */}
            <div className="space-y-6">
              {/* Impostazioni agente */}
              <div className="rounded-2xl border border-white/5 bg-neutral-900 p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-2.5 border-b border-white/5 pb-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 text-brand-400">
                    <Settings2 size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {dict.deploy.agentSettings}
                    </h2>
                    <p className="text-xs font-semibold text-neutral-500">
                      {dict.deploy.agentSettingsDesc}
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-neutral-300">
                      <User size={14} className="text-brand-400" />
                      {dict.deploy.businessName}
                    </span>
                    <input
                      defaultValue="Acme Studio"
                      className="h-11 w-full rounded-xl border border-white/10 bg-neutral-800 px-4 text-sm text-white placeholder-neutral-500 outline-none transition-all focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-neutral-300">
                      <Zap size={14} className="text-brand-400" />
                      {dict.deploy.mainGoal}
                    </span>
                    <input
                      defaultValue={agent.tasks[0]}
                      className="h-11 w-full rounded-xl border border-white/10 bg-neutral-800 px-4 text-sm text-white placeholder-neutral-500 outline-none transition-all focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-neutral-300">
                      <Volume2 size={14} className="text-brand-400" />
                      {dict.deploy.tone}
                    </span>
                    <select
                      defaultValue={dict.deploy.toneOptions[0]}
                      className="h-11 w-full appearance-none rounded-xl border border-white/10 bg-neutral-800 px-4 text-sm text-white outline-none transition-all focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23a3a3a3%22%20strokeWidth%3D%222%22%20strokeLinecap%3D%22round%22%20strokeLinejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-size-[16px] bg-position-[right_14px_center] bg-no-repeat"
                    >
                      {dict.deploy.toneOptions.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-neutral-300">
                      <Shield size={14} className="text-brand-400" />
                      {dict.deploy.escalation}
                    </span>
                    <select
                      defaultValue={dict.deploy.escalationOptions[0]}
                      className="h-11 w-full appearance-none rounded-xl border border-white/10 bg-neutral-800 px-4 text-sm text-white outline-none transition-all focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23a3a3a3%22%20strokeWidth%3D%222%22%20strokeLinecap%3D%22round%22%20strokeLinejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-size-[16px] bg-position-[right_14px_center] bg-no-repeat"
                    >
                      {dict.deploy.escalationOptions.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              {/* Connetti strumenti */}
              <div className="rounded-2xl border border-white/5 bg-neutral-900 p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-2.5 border-b border-white/5 pb-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/15 text-purple-400">
                    <Plug size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {dict.deploy.connectTools}
                    </h2>
                    <p className="text-xs font-semibold text-neutral-500">
                      {dict.deploy.connectToolsDesc}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {agent.integrations.map((integration) => {
                    const kind = integrationKind(integration);
                    const available = isIntegrationAvailable(integration);
                    const expanded = connectingIntegration === integration;
                    const genericProvider = kind && ["notion", "slack", "hubspot", "google_sheets", "github", "clickup", "asana"].includes(kind) ? kind : null;
                    const connected =
                      (kind === "shopify" && connections.shopifyConnected) ||
                      (kind === "google" && connections.googleConnected) ||
                      (genericProvider && !!(connections.genericConnected as Record<string, boolean>)[genericProvider]);
                    const connectedDetail =
                      kind === "shopify"
                        ? connections.shopifyShops[0]
                        : kind === "google"
                          ? connections.googleEmail
                          : genericProvider
                            ? (connections.genericMeta as Record<string, { externalId: string | null }>)[genericProvider]?.externalId ?? undefined
                            : undefined;
                    return (
                      <div key={integration}>
                        <button
                          type="button"
                          onClick={() => startConnect(integration)}
                          disabled={!available}
                          className={`group flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-all ${
                            connected
                              ? "border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50"
                              : !available
                                ? "cursor-not-allowed border-white/5 bg-neutral-800/40"
                                : "border-white/5 bg-neutral-800/60 hover:border-brand-500/30 hover:bg-neutral-800"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-all ${
                                connected
                                  ? "bg-emerald-500/15 text-emerald-400"
                                  : "bg-white/5 text-neutral-400 group-hover:bg-brand-500/15 group-hover:text-brand-400"
                              }`}
                            >
                              <Plug size={16} />
                            </span>
                            <span>
                              <span className="block text-sm font-bold text-white">
                                {integration}
                              </span>
                              {connected ? (
                                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                  {dict.deploy.connected}
                                  {connectedDetail ? ` · ${connectedDetail}` : ""}
                                </span>
                              ) : (
                                <span className={`text-xs font-semibold ${available ? "text-neutral-500" : "text-amber-400/80"}`}>
                                  {!available
                                    ? dict.common.comingSoonShort
                                    : kind
                                      ? dict.deploy.oauthSecure
                                      : dict.deploy.tryInChat}
                                </span>
                              )}
                            </span>
                          </span>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                              connected
                                ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 group-hover:bg-emerald-500/20"
                                : !available
                                  ? "border border-amber-500/40 bg-amber-500/10 text-amber-300"
                                  : "border border-brand-500/40 bg-brand-500/10 text-brand-300 group-hover:bg-brand-500 group-hover:text-white"
                            }`}
                          >
                            {connected
                              ? dict.deploy.manage
                              : available
                                ? dict.deploy.connect
                                : dict.common.comingSoon}
                            {available && (
                              <ArrowRight
                                size={12}
                                className="transition-transform group-hover:translate-x-0.5"
                              />
                            )}
                          </span>
                        </button>

                        {/* Form inline del dominio Shopify (aperto al click) */}
                        {expanded && kind === "shopify" && !connected && (
                          <div className="mt-2 rounded-xl border border-white/5 bg-neutral-900 p-3">
                            <div className="flex gap-2">
                              <input
                                value={shopDomain}
                                onChange={(e) => {
                                  setShopDomain(e.target.value);
                                  setShopDomainError(false);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter")
                                    connectShopify(shopDomain);
                                }}
                                placeholder={dict.deploy.shopifyPlaceholder}
                                autoFocus
                                aria-invalid={shopDomainError}
                                className={`h-10 flex-1 rounded-xl border bg-neutral-800 px-4 text-sm text-white placeholder-neutral-500 outline-none transition-all focus:ring-1 ${shopDomainError ? "border-red-500/60" : "border-white/10 focus:border-brand-500/50 focus:ring-brand-500/20"}`}
                              />
                              <button
                                type="button"
                                onClick={() => connectShopify(shopDomain)}
                                disabled={!shopDomain.trim()}
                                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand-500 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <ExternalLink size={14} />
                                {dict.deploy.connect}
                              </button>
                            </div>
                            {shopDomainError && (
                              <p className="mt-2 text-xs font-semibold text-red-400">
                                Dominio non valido — usa tuo-negozio.myshopify.com
                              </p>
                            )}
                            <p className="mt-2 text-xs text-neutral-500">
                              {dict.deploy.shopifyOAuthDesc}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-2xl border border-white/5 bg-neutral-900 p-6 shadow-sm">
                <div className="mb-5 flex items-center gap-2.5 border-b border-white/5 pb-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 text-brand-400">
                    <Rocket size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {dict.deploy.deploymentSummary}
                    </h2>
                    <p className="text-xs font-semibold text-neutral-500">
                      {dict.deploy.reviewBefore}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-500">
                      {dict.deploy.agent}
                    </span>
                    <span className="text-sm font-bold text-white">
                      {agent.shortName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-500">
                      {dict.deploy.category}
                    </span>
                    <span className="text-sm font-bold text-white">
                      {agent.category}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-500">
                      {dict.deploy.setupTime}
                    </span>
                    <span className="text-sm font-bold text-white">
                      {agent.setupTime}
                    </span>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5">
                  <div className="rounded-xl border border-white/5 bg-neutral-800/60 p-3.5 transition-all hover:border-white/10">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-white">
                          {dict.deploy.starter}
                        </p>
                        <p className="text-xs text-neutral-500">€9,99/mese</p>
                      </div>
                      <span className="text-[10px] font-semibold text-neutral-500">
                        300 conv/mese
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1">
                      <li className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                        <Check size={11} className="text-brand-400" />
                        {dict.deploy.toolsBase}
                      </li>
                      <li className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                        <Check size={11} className="text-brand-400" />
                        {dict.deploy.leadCapture}
                      </li>
                    </ul>
                  </div>
                  <div className="rounded-xl border border-brand-500/40 bg-brand-500/10 p-3.5 transition-all hover:border-brand-500/60">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-white">
                          {dict.deploy.growth}
                        </p>
                        <p className="text-xs text-neutral-400">€14,99/mese</p>
                      </div>
                      <span className="rounded-full bg-brand-500/20 px-2 py-0.5 text-[10px] font-bold text-brand-300">
                        {dict.deploy.popular}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] text-neutral-500">
                      <span>1.000 conv/mese</span>
                    </div>
                    <ul className="mt-1.5 space-y-1">
                      <li className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                        <Check size={11} className="text-brand-400" />
                        {dict.deploy.fullTools}
                      </li>
                      <li className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                        <Check size={11} className="text-brand-400" />
                        {dict.deploy.leadCapture}
                      </li>
                      <li className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                        <Check size={11} className="text-brand-400" />
                        {dict.deploy.prioritySupport}
                      </li>
                    </ul>
                  </div>
                </div>

                <label className="mt-6 flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-neutral-500 text-brand-500 accent-brand-500"
                  />
                  <span className="text-xs leading-relaxed text-neutral-400">
                    {dict.deploy.consentPrefix}{" "}
                    <Link
                      href="/terms"
                      className="font-semibold text-brand-400 hover:underline"
                    >
                      {dict.deploy.consentTerms}
                    </Link>{" "}
                    {dict.deploy.consentConjunction}{" "}
                    <Link
                      href="/privacy"
                      className="font-semibold text-brand-400 hover:underline"
                    >
                      {dict.deploy.consentPrivacy}
                    </Link>
                    .
                  </span>
                </label>

                {/* Admin: nessun checkout Stripe/PayPal — accesso già incluso,
                    va diretto in chat. Utenti normali: acquisto Stripe. */}
                {isAdmin ? (
                  <Link
                    href={`/chat?agent=${agent?.slug}`}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400"
                  >
                    <Rocket size={16} />
                    {dict.deploy.openChat}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={isCheckingOut || !acceptedTerms}
                    onClick={async () => {
                      setIsCheckingOut(true);
                      try {
                        // Coupon già reclamato dal banner → il server applica
                        // lo sconto come prezzo già scontato (niente UI coupon su Stripe).
                        let claimedCoupon: string | null = null;
                        try {
                          claimedCoupon =
                            localStorage.getItem("coupon_agentcloud50_claimed") === "true"
                              ? COUPON_CODE
                              : null;
                        } catch {
                          claimedCoupon = null;
                        }
                        const res = await fetch("/api/checkout", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            agentId: agent.slug,
                            ...(claimedCoupon ? { couponCode: claimedCoupon } : {}),
                          }),
                        });
                        const data = await res.json();
                        if (data.url) {
                          window.location.href = data.url;
                        }
                      } catch {
                        // in caso di errore l'utente resta sulla pagina
                      } finally {
                        setIsCheckingOut(false);
                      }
                    }}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/20 transition-all hover:bg-brand-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Rocket size={16} />
                    {isCheckingOut
                      ? dict.common.close
                      : dict.deploy.buyNow}
                  </button>
                )}
                {/* Nota pagamento solo per utenti normali: l'admin non paga. */}
                {!isAdmin && (
                  <p className="mt-2 text-center text-xs font-semibold text-neutral-500">
                    {dict.deploy.stripeSecureDesc}
                  </p>
                )}
                <p className="mt-2 text-center text-xs text-neutral-600">
                  <>
                    {dict.deploy.customAgentPrompt}{" "}                     <Link href="/contact" className="font-bold text-brand-400 hover:underline">
                      {dict.deploy.requestDemoLabel}
                    </Link>
                  </>
                </p>
              </div>

              {/* Opzioni di consegna */}
              <div className="rounded-2xl border border-white/5 bg-neutral-900 p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2.5 border-b border-white/5 pb-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/15 text-purple-400">
                    <Zap size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {dict.deploy.deliveryOptions}
                    </h2>
                    <p className="text-xs font-semibold text-neutral-500">
                      {dict.deploy.deliveryOptionsDesc}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Opzione B: link diretto */}
                  <div className="rounded-xl border border-brand-500/30 bg-brand-500/10 p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                        B
                      </span>
                      <span className="text-sm font-bold text-white">
                        {dict.deploy.directLink}
                      </span>
                      <span className="ml-auto rounded-full bg-brand-500/20 px-2 py-0.5 text-[10px] font-bold text-brand-300">
                        {dict.deploy.recommended}
                      </span>
                    </div>
                    <p className="mb-3 text-xs font-semibold text-neutral-400">
                      {dict.deploy.directLinkDesc}
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        readOnly
                        value={`${origin}/a/${agent.slug}`}
                        className="h-9 flex-1 rounded-lg border border-white/10 bg-neutral-900 px-3 text-xs text-neutral-300 outline-none select-all"
                        onClick={(e) => (e.target as HTMLInputElement).select()}
                      />
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(
                            `${origin}/a/${agent.slug}`,
                          );
                          setCopiedLink(true);
                          setTimeout(() => setCopiedLink(false), 2000);
                        }}
                        className="h-9 shrink-0 rounded-lg bg-brand-500 px-3 text-xs font-bold text-white transition-colors hover:bg-brand-400"
                      >
                        {copiedLink ? dict.deploy.copied : dict.deploy.copy}
                      </button>
                    </div>
                  </div>

                  {/* Opzione A: script di embed */}
                  <div className="rounded-xl border border-white/5 bg-neutral-800/60 p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-500 text-white text-xs font-bold">
                        A
                      </span>
                      <span className="text-sm font-bold text-white">
                        {dict.deploy.embedScript}
                      </span>
                    </div>
                    <p className="mb-3 text-xs font-semibold text-neutral-500">
                      <span dangerouslySetInnerHTML={{ __html: dict.deploy.embedScriptDesc }} />
                    </p>
                    {/* Shopify: lo snippet manuale non è il percorso conforme.
                        Il codice dello storefront deve arrivare da un'app embed
                        (theme app extension), altrimenti la review fallisce. */}
                    <p className="mb-3 rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-[11px] leading-relaxed text-green-200">
                      <strong className="font-bold text-green-100">
                        {dict.deploy.shopifyNote}
                      </strong>{" "}
                      {dict.deploy.shopifyNoteDesc}
                    </p>
                    <div className="relative">
                      {/* break-all evita che il lungo tag script imposti la
                          larghezza min-content della pagina (causava scroll
                          orizzontale di 180px su schermi 320–414px). */}
                      <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-neutral-950 p-3 text-[10px] leading-relaxed text-green-400">
{`<script src="${origin}/api/embed/${agent.slug}"></script>`}
                      </pre>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(
                            `<script src="${origin}/api/embed/${agent.slug}"></script>`,
                          );
                          setCopiedEmbed(true);
                          setTimeout(() => setCopiedEmbed(false), 2000);
                        }}
                        className="touch-target absolute top-2 right-2 rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-white hover:bg-white/20 transition-colors"
                      >
                        {copiedEmbed ? dict.deploy.copied : dict.deploy.copy}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

// --- Helper per window.location.origin usati con useSyncExternalStore ---

function subscribeToLocation() {
  // l'origin non cambia mai per la vita della pagina — nessuna sottoscrizione.
  return () => {};
}

function getWindowOrigin() {
  return window.location.origin;
}

function getServerOrigin() {
  return getSiteUrl();
}
