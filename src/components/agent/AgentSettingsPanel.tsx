"use client";

import type { ReactNode } from "react";

/**
 * Impostazioni di un agente: livello di autonomia, conferma per tipo di
 * azione, budget per esecuzione e notifiche.
 *
 * Autonomia e conferme si salvano subito a ogni scelta (PATCH
 * /api/agents/autonomy, la tabella letta dal runner). Budget e notifiche
 * hanno un bottone Salva (PUT /api/agents/settings): sono numeri che si
 * scrivono, salvarli a ogni tasto non avrebbe senso.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check, Gauge, Pencil, Send, ShieldCheck, SlidersHorizontal, Smartphone, Sparkles } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import { agentSettingsCopy } from "@/lib/i18n/agent-settings";
import {
  AGENT_NAME_MAX_LENGTH,
  AGENT_SETTINGS_LIMITS,
  type ActionGroupId,
  type AgentSettings,
} from "@/lib/agents/agent-settings";

type Level = "L0" | "L1" | "L2" | "L3";
const LEVELS: Level[] = ["L0", "L1", "L2", "L3"];
/** Default del runner per le azioni con effetti senza riga esplicita. */
const SIDE_EFFECT_DEFAULT: Level = "L1";

type SmsState = { configured: boolean; phone: string | null; pending: string | null };
type TelegramState = { configured: boolean; linked: boolean };

type Loaded = {
  settings: AgentSettings;
  autonomy: { agentLevel: Level | null; actions: Record<string, Level>; promotionSuggested: boolean };
  actionGroups: { id: ActionGroupId; tools: string[] }[];
};

const card = "rounded-2xl border border-line surface-glass-60 p-5 sm:p-6";
const sectionTitle = "flex items-center gap-2 text-sm font-bold text-[var(--ink)]";
const hint = "mt-1 text-sm text-[var(--ink-muted)]";

export default function AgentSettingsPanel({
  agentSlug,
  agentName,
  owned,
  extra,
}: {
  agentSlug: string;
  agentName: string;
  owned: boolean;
  /** Sezioni specifiche dell'agente, in fondo alla pagina. */
  extra?: ReactNode;
}) {
  const { locale } = useLanguage();
  const copy = agentSettingsCopy(locale);
  const [data, setData] = useState<Loaded | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [draft, setDraft] = useState<AgentSettings | null>(null);
  const [savedName, setSavedName] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [sms, setSms] = useState<SmsState | null>(null);
  const [telegram, setTelegram] = useState<TelegramState | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/agents/settings?agent=${encodeURIComponent(agentSlug)}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as Loaded;
      setData(json);
      setDraft(json.settings);
      setSavedName(json.settings.customName);
    } catch {
      setLoadFailed(true);
    }
  }, [agentSlug]);

  useEffect(() => {
    // Caricamento iniziale dal server: il setState arriva dopo il fetch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    fetch("/api/notifications/sms", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<SmsState>) : null))
      .then(setSms)
      .catch(() => setSms(null));
    fetch("/api/notifications/telegram", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<TelegramState>) : null))
      .then(setTelegram)
      .catch(() => setTelegram(null));
  }, [load]);

  useEffect(() => {
    if (status?.kind !== "ok") return;
    const timer = setTimeout(() => setStatus(null), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  async function patchLevel(action: string, level: Level) {
    const res = await fetch("/api/agents/autonomy", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentSlug, action, livello: level }),
    });
    if (!res.ok) throw new Error(String(res.status));
  }

  async function setAgentLevel(level: Level) {
    if (!data) return;
    setBusy("level");
    try {
      await patchLevel("", level);
      setData({ ...data, autonomy: { ...data.autonomy, agentLevel: level } });
      setStatus({ kind: "ok", text: copy.saved });
    } catch {
      setStatus({ kind: "error", text: copy.error });
    } finally {
      setBusy(null);
    }
  }

  async function setGroupLevel(tools: string[], level: Level, groupId: string) {
    if (!data) return;
    setBusy(groupId);
    try {
      await Promise.all(tools.map((tool) => patchLevel(tool, level)));
      const actions = { ...data.autonomy.actions };
      for (const tool of tools) actions[tool] = level;
      setData({ ...data, autonomy: { ...data.autonomy, actions } });
      setStatus({ kind: "ok", text: copy.saved });
    } catch {
      setStatus({ kind: "error", text: copy.error });
    } finally {
      setBusy(null);
    }
  }

  async function saveSettings() {
    if (!draft) return;
    setBusy("settings");
    try {
      const res = await fetch("/api/agents/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentSlug, settings: draft }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as { settings: AgentSettings };
      setDraft(json.settings);
      setSavedName(json.settings.customName);
      setStatus({ kind: "ok", text: copy.saved });
    } catch {
      setStatus({ kind: "error", text: copy.error });
    } finally {
      setBusy(null);
    }
  }

  const agentLevel = data?.autonomy.agentLevel ?? null;
  // Livello effettivo di un tool: riga specifica → livello agente → default.
  const effective = (tool: string): Level =>
    data?.autonomy.actions[tool] ?? agentLevel ?? SIDE_EFFECT_DEFAULT;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-24 sm:px-6">
      <header className="pt-10 pb-6 sm:pt-14">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/15">
            <SlidersHorizontal size={20} className="text-brand-400" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">{t(copy.title, { name: savedName || agentName })}</h1>
            <p className="mt-1 max-w-xl text-sm text-[var(--ink-muted)]">{copy.subtitle}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
          <Link href="/dashboard/approvals" className="rounded-full border border-line px-3 py-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)]">
            {copy.openApprovals}
          </Link>
          <Link href="/dashboard/schedules" className="rounded-full border border-line px-3 py-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)]">
            {copy.openSchedules}
          </Link>
        </div>
      </header>

      <p className="mb-4 rounded-xl border border-line surface-raised px-4 py-3 text-sm text-[var(--ink-muted)]">{copy.scope}</p>
      {!owned && (
        <p className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">{copy.notOwned}</p>
      )}
      {status && (
        <p role="status" className={`mb-4 text-sm ${status.kind === "ok" ? "text-emerald-400" : "text-red-400"}`}>
          {status.text}
        </p>
      )}

      {loadFailed && <p className="text-sm text-red-400">{copy.loadError}</p>}
      {!data && !loadFailed && <div className="h-64 animate-pulse rounded-2xl surface-tint-hair" />}

      {data && draft && (
        <div className="space-y-5">
          <section className={card}>
            <label htmlFor="agent-name" className={sectionTitle}>
              <Pencil size={16} className="text-brand-400" /> {copy.nameTitle}
            </label>
            <p id="agent-name-hint" className={hint}>{copy.nameHint}</p>
            <form
              className="mt-4 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void saveSettings();
              }}
            >
              <input
                id="agent-name"
                aria-describedby="agent-name-hint"
                maxLength={AGENT_NAME_MAX_LENGTH}
                placeholder={agentName}
                value={draft.customName}
                onChange={(e) => setDraft({ ...draft, customName: e.target.value })}
                className="min-w-0 flex-1 rounded-xl border border-line surface-sunken px-3 py-2 text-base text-[var(--ink)] outline-none focus:border-brand-500 sm:text-sm"
              />
              <button
                type="submit"
                disabled={busy !== null}
                className="shrink-0 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400 disabled:opacity-50"
              >
                {busy === "settings" ? copy.saving : copy.save}
              </button>
            </form>
          </section>

          <section className={card} aria-labelledby="autonomy-title">
            <h2 id="autonomy-title" className={sectionTitle}>
              <ShieldCheck size={16} className="text-brand-400" /> {copy.levelTitle}
            </h2>
            <p className={hint}>{copy.levelHint}</p>
            {data.autonomy.promotionSuggested && (
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-brand-500/10 px-3 py-2 text-sm text-brand-300">
                <Sparkles size={15} className="mt-0.5 shrink-0" /> {copy.promotion}
              </p>
            )}
            <div className="mt-4 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-labelledby="autonomy-title">
              {LEVELS.map((level) => {
                const current = (agentLevel ?? SIDE_EFFECT_DEFAULT) === level;
                return (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={current}
                    disabled={busy !== null}
                    onClick={() => void setAgentLevel(level)}
                    className={`rounded-xl border p-3 text-start transition-colors disabled:opacity-60 ${
                      current ? "border-brand-400/60 bg-brand-500/10" : "border-line hover:surface-tint-hover"
                    }`}
                  >
                    <span className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                      <span className="rounded-md surface-tint-soft px-1.5 py-0.5 font-mono text-[11px]">{level}</span>
                      {copy.levels[level].name}
                      {level === SIDE_EFFECT_DEFAULT && !agentLevel && (
                        <span className="text-[11px] font-semibold text-[var(--ink-faint)]">· {copy.defaultBadge}</span>
                      )}
                      {current && <Check size={14} className="ms-auto text-brand-400" />}
                    </span>
                    <span className="mt-1 block text-xs text-[var(--ink-muted)]">{copy.levels[level].desc}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className={card} aria-labelledby="actions-title">
            <h2 id="actions-title" className={sectionTitle}>
              <Check size={16} className="text-brand-400" /> {copy.actionsTitle}
            </h2>
            <p className={hint}>{data.actionGroups.length ? copy.actionsHint : copy.noActions}</p>
            <ul className="mt-4 divide-y divide-[var(--line)]">
              {data.actionGroups.map((group) => {
                const levels = new Set(group.tools.map(effective));
                const single = levels.size === 1 ? [...levels][0] : null;
                const choice = single === "L3" ? "L2" : single;
                const options: [Level, string][] = [
                  ["L0", copy.blocked],
                  ["L1", copy.askFirst],
                  ["L2", copy.actAndNotify],
                ];
                return (
                  <li key={group.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm text-[var(--ink-emphasis)]">{copy.groups[group.id]}</span>
                    <div className="inline-flex shrink-0 rounded-full border border-line p-0.5" role="radiogroup" aria-label={copy.groups[group.id]}>
                      {options.map(([level, label]) => (
                        <button
                          key={level}
                          type="button"
                          role="radio"
                          aria-checked={choice === level}
                          disabled={busy !== null}
                          onClick={() => void setGroupLevel(group.tools, level, group.id)}
                          className={`rounded-full px-3 py-1 text-xs font-bold transition-colors disabled:opacity-60 ${
                            choice === level ? "bg-brand-500/20 text-brand-300" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className={card} aria-labelledby="budget-title">
            <h2 id="budget-title" className={sectionTitle}>
              <Gauge size={16} className="text-brand-400" /> {copy.budgetTitle}
            </h2>
            <p className={hint}>{copy.budgetHint}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["maxCreditsPerRun", copy.credits],
                  ["maxStepsPerRun", copy.steps],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block">
                  <span className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">{label}</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={AGENT_SETTINGS_LIMITS[key].min}
                    max={AGENT_SETTINGS_LIMITS[key].max}
                    value={draft[key]}
                    onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value) })}
                    className="w-full rounded-xl border border-line surface-sunken px-3 py-2 text-base text-[var(--ink)] outline-none focus:border-brand-500 sm:text-sm"
                  />
                  <span className="mt-1 block text-[11px] text-[var(--ink-faint)]">
                    {AGENT_SETTINGS_LIMITS[key].min}–{AGENT_SETTINGS_LIMITS[key].max}
                  </span>
                </label>
              ))}
            </div>

            <h2 className={`${sectionTitle} mt-6`}>
              <Bell size={16} className="text-brand-400" /> {copy.notifyTitle}
            </h2>
            <div className="mt-3 space-y-2">
              {(
                [
                  ["notifyApprovals", copy.notifyApprovals],
                  ["notifyActions", copy.notifyActions],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line px-3 py-2.5">
                  <span className="text-sm text-[var(--ink-emphasis)]">{label}</span>
                  <input
                    type="checkbox"
                    checked={draft[key]}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.checked })}
                    className="h-4 w-4 accent-brand-500"
                  />
                </label>
              ))}
              {telegram?.configured ? (
                <label
                  className={`flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2.5 ${
                    telegram.linked ? "cursor-pointer" : "opacity-60"
                  }`}
                >
                  <span className="text-sm text-[var(--ink-emphasis)]">
                    {copy.notifyTelegram}
                    {!telegram.linked && <span className="block text-xs text-[var(--ink-faint)]">{copy.tgNeedsLink}</span>}
                  </span>
                  <input
                    type="checkbox"
                    disabled={!telegram.linked}
                    checked={draft.notifyTelegram && telegram.linked}
                    onChange={(e) => setDraft({ ...draft, notifyTelegram: e.target.checked })}
                    className="h-4 w-4 accent-brand-500"
                  />
                </label>
              ) : (
                <ComingSoonRow label={copy.notifyTelegram} badge={copy.comingSoon} />
              )}
              {sms?.configured ? (
                <label
                  className={`flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2.5 ${
                    sms.phone ? "cursor-pointer" : "opacity-60"
                  }`}
                >
                  <span className="text-sm text-[var(--ink-emphasis)]">
                    {copy.notifySms}
                    {!sms.phone && <span className="block text-xs text-[var(--ink-faint)]">{copy.smsNeedsPhone}</span>}
                  </span>
                  <input
                    type="checkbox"
                    disabled={!sms.phone}
                    checked={draft.notifySms && Boolean(sms.phone)}
                    onChange={(e) => setDraft({ ...draft, notifySms: e.target.checked })}
                    className="h-4 w-4 accent-brand-500"
                  />
                </label>
              ) : (
                <ComingSoonRow label={copy.notifySms} badge={copy.comingSoon} />
              )}
            </div>
            {telegram?.configured && <TelegramField state={telegram} onChange={setTelegram} />}
            {sms && <SmsPhoneField sms={sms} onChange={setSms} />}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void saveSettings()}
                className="rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400 disabled:opacity-50"
              >
                {busy === "settings" ? copy.saving : copy.save}
              </button>
            </div>
          </section>
          {extra}
        </div>
      )}
    </div>
  );
}

/**
 * Numero per gli SMS, unico per l'account: si collega con un codice di
 * verifica mandato via SMS (POST → codice, PUT → conferma, DELETE → rimuovi).
 */
function SmsPhoneField({ sms, onChange }: { sms: SmsState; onChange: (next: SmsState) => void }) {
  const { locale } = useLanguage();
  const copy = agentSettingsCopy(locale);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [editing, setEditing] = useState(!sms.phone);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errorText = (status: number, err?: string) =>
    status === 429
      ? copy.smsRateLimited
      : err === "invalid_phone"
        ? copy.smsInvalidPhone
        : err === "invalid_code"
          ? copy.smsInvalidCode
          : copy.error;

  async function call(method: "POST" | "PUT" | "DELETE", body?: object) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/notifications/sms", {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; pending?: string; phone?: string };
      if (!res.ok) {
        setError(errorText(res.status, json.error));
        return;
      }
      if (method === "POST") onChange({ ...sms, pending: json.pending ?? null });
      if (method === "PUT") {
        onChange({ ...sms, phone: json.phone ?? null, pending: null });
        setEditing(false);
        setCode("");
      }
      if (method === "DELETE") {
        onChange({ ...sms, phone: null, pending: null });
        setEditing(true);
      }
    } catch {
      setError(copy.error);
    } finally {
      setBusy(false);
    }
  }

  if (!sms.configured) return null;

  const field =
    "min-w-0 flex-1 rounded-xl border border-line surface-sunken px-3 py-2 text-base text-[var(--ink)] outline-none focus:border-brand-500 sm:text-sm";
  const button =
    "shrink-0 rounded-full border border-line px-4 py-2 text-sm font-bold text-[var(--ink)] transition-colors hover:surface-tint-hover disabled:opacity-50";

  return (
    <div className="mt-4 rounded-xl border border-line px-3 py-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
        <Smartphone size={15} className="text-brand-400" /> {copy.smsPhoneTitle}
      </p>
      <p className="mt-1 text-xs text-[var(--ink-muted)]">{copy.smsPhoneHint}</p>

      {sms.phone && !editing ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="me-auto text-sm font-semibold tabular-nums text-[var(--ink-emphasis)]">{sms.phone}</span>
          <button type="button" className={button} disabled={busy} onClick={() => setEditing(true)}>
            {copy.smsChange}
          </button>
          <button type="button" className={button} disabled={busy} onClick={() => void call("DELETE")}>
            {copy.smsRemove}
          </button>
        </div>
      ) : (
        <>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void call("POST", { phone, locale });
            }}
          >
            <input
              type="tel"
              autoComplete="tel"
              aria-label={copy.smsPhoneTitle}
              placeholder={copy.smsPhonePlaceholder}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={field}
            />
            <button type="submit" className={button} disabled={busy || !phone.trim()}>
              {copy.smsSendCode}
            </button>
          </form>
          {sms.pending && (
            <form
              className="mt-3"
              onSubmit={(e) => {
                e.preventDefault();
                void call("PUT", { code });
              }}
            >
              <p className="text-xs text-[var(--ink-muted)]">{t(copy.smsCodeSent, { phone: sms.pending })}</p>
              <div className="mt-2 flex gap-2">
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  aria-label={copy.smsCodeLabel}
                  placeholder={copy.smsCodeLabel}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  className={`${field} tracking-[0.3em]`}
                />
                <button type="submit" className={button} disabled={busy || code.length !== 6}>
                  {copy.smsConfirm}
                </button>
              </div>
            </form>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Chat Telegram per gli avvisi, unica per l'account. "Collega" apre il bot
 * con un link firmato; premuto Avvia, il webhook collega la chat e qui un
 * controllo periodico se ne accorge da solo.
 */
function TelegramField({ state, onChange }: { state: TelegramState; onChange: (next: TelegramState) => void }) {
  const { locale } = useLanguage();
  const copy = agentSettingsCopy(locale);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!waiting || state.linked) return;
    let tries = 0;
    const id = window.setInterval(async () => {
      tries += 1;
      const res = await fetch("/api/notifications/telegram", { cache: "no-store" }).catch(() => null);
      const next = res?.ok ? ((await res.json()) as TelegramState) : null;
      if (next?.linked) onChange(next);
      // 15 minuti, come la validità del link.
      if (next?.linked || tries >= 300) {
        window.clearInterval(id);
        setWaiting(false);
      }
    }, 3000);
    return () => window.clearInterval(id);
  }, [waiting, state.linked, onChange]);

  async function connect() {
    setError(false);
    // Finestra aperta subito, dentro il clic: dopo l'await il browser la bloccherebbe.
    const tab = window.open("", "_blank");
    const res = await fetch("/api/notifications/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale }),
    }).catch(() => null);
    const json = res?.ok ? ((await res.json()) as { url?: string }) : null;
    if (!json?.url) {
      tab?.close();
      setError(true);
      return;
    }
    if (tab) tab.location.href = json.url;
    else window.location.href = json.url;
    setWaiting(true);
  }

  async function disconnect() {
    const res = await fetch("/api/notifications/telegram", { method: "DELETE" }).catch(() => null);
    if (res?.ok) onChange({ ...state, linked: false });
    else setError(true);
  }

  const button =
    "shrink-0 rounded-full border border-line px-4 py-2 text-sm font-bold text-[var(--ink)] transition-colors hover:surface-tint-hover disabled:opacity-50";

  return (
    <div className="mt-4 rounded-xl border border-line px-3 py-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
        <Send size={15} className="text-brand-400" /> {copy.tgTitle}
      </p>
      <p className="mt-1 text-xs text-[var(--ink-muted)]">{copy.tgHint}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {state.linked ? (
          <>
            <span className="me-auto flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
              <Check size={14} /> {copy.tgConnected}
            </span>
            <button type="button" className={button} onClick={() => void disconnect()}>
              {copy.tgDisconnect}
            </button>
          </>
        ) : (
          <>
            <button type="button" className={button} onClick={() => void connect()}>
              {copy.tgConnect}
            </button>
            {waiting && <span className="text-xs text-[var(--ink-muted)]">{copy.tgWaiting}</span>}
          </>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-400">
          {copy.error}
        </p>
      )}
    </div>
  );
}

/** Canale non ancora disponibile: visibile ma spento. */
function ComingSoonRow({ label, badge }: { label: string; badge: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2.5 opacity-60">
      <span className="text-sm text-[var(--ink-emphasis)]">{label}</span>
      <span className="rounded-full surface-tint-soft px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
        {badge}
      </span>
    </div>
  );
}
