"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Monitor, Rocket, Smartphone, X } from "@/components/icons";
import { t } from "@/lib/i18n/interpolate";
import type { CommandCenterCopy } from "@/lib/i18n/command-center";
import { siteContent, type Project } from "@/lib/command-center/mock";
import { siteHtml } from "@/lib/command-center/site";
import { useStore } from "./store";
import { AgentAvatar, btn, panel } from "./ui";

const THINK_MS = 900;

export default function SiteView({ copy, project }: { copy: CommandCenterCopy; project: Project }) {
  const { data, lang, siteRequest, agentSays, restoreVersion, notify } = useStore();
  const site = data.sites[project.id];
  const spec = site.versions[site.current];
  const html = siteHtml(spec, siteContent(lang, project), project.color, lang);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [input, setInput] = useState("");
  const [working, setWorking] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [site.chat.length, working]);

  const ask = (text: string) => {
    if (!text.trim() || working) return;
    setInput("");
    const reply = siteRequest(project.id, text.trim());
    setWorking(true);
    setTimeout(() => {
      agentSays(project.id, copy.site.replies[reply]);
      setWorking(false);
    }, THINK_MS);
  };

  const exportHtml = () => {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.html`;
    a.click();
    URL.revokeObjectURL(url);
    notify(copy.site.exported);
  };

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 lg:h-[calc(100dvh-14rem)] lg:grid-cols-[340px_minmax(0,1fr)]">
      {/* Chat con l'agente */}
      <section className={`${panel} flex min-h-[420px] flex-col overflow-hidden`} aria-label={copy.site.chatTitle}>
        <div className="flex items-center gap-2.5 border-b border-zinc-100 px-4 py-3">
          <AgentAvatar slug="web-store-architect" size={26} />
          <h2 className="text-sm font-semibold">{copy.site.chatTitle}</h2>
        </div>
        <div ref={log} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
          <Bubble role="agent" text={copy.site.welcome} />
          {site.chat.map((m, i) => (
            <Bubble key={i} role={m.role} text={m.text} />
          ))}
          {working && (
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Loader2 size={13} className="animate-spin motion-reduce:animate-none" />
              {copy.site.working}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5 px-4 pb-2">
          {copy.site.suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => ask(s)}
              disabled={working}
              className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
        <form
          className="flex items-end gap-2 border-t border-zinc-100 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(input);
              }
            }}
            placeholder={copy.site.chatPlaceholder}
            aria-label={copy.site.chatPlaceholder}
            className="flex-1 resize-none rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
          <button type="submit" className={btn.primary} disabled={!input.trim() || working}>
            {copy.site.send}
          </button>
        </form>
      </section>

      {/* Anteprima */}
      <section className={`${panel} flex min-h-[560px] flex-col overflow-hidden`} aria-label={copy.site.preview}>
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-100 px-3 py-2">
          <div className="inline-flex rounded-lg border border-zinc-200 p-0.5" role="tablist" aria-label={copy.site.preview}>
            {(["desktop", "mobile"] as const).map((d) => (
              <button
                key={d}
                type="button"
                role="tab"
                aria-selected={device === d}
                onClick={() => setDevice(d)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs ${device === d ? "bg-zinc-950 text-fixed-white" : "text-zinc-600 hover:text-zinc-950"}`}
              >
                {d === "desktop" ? <Monitor size={13} /> : <Smartphone size={13} />}
                {d === "desktop" ? copy.site.desktop : copy.site.mobile}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1.5 text-xs text-zinc-500">
            <span className="sr-only">{copy.site.versions}</span>
            <select
              value={site.current}
              onChange={(e) => restoreVersion(project.id, Number(e.target.value))}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-700 outline-none focus:border-brand-500"
            >
              {site.versions.map((_, i) => (
                <option key={i} value={i}>
                  {t(copy.site.version, { n: String(i + 1) })}
                  {i === site.versions.length - 1 ? ` (${copy.site.current})` : ""}
                </option>
              ))}
            </select>
          </label>
          <div className="ml-auto flex gap-2">
            <button type="button" className={btn.ghost} onClick={exportHtml}>
              <Download size={13} />
              {copy.site.export}
            </button>
            <button type="button" className={btn.brand} onClick={() => setPublishing(true)}>
              <Rocket size={13} />
              {copy.site.publish}
            </button>
          </div>
        </div>
        <div className="flex flex-1 justify-center overflow-hidden bg-[repeating-linear-gradient(0deg,#fafafa_0_1px,transparent_1px_24px),repeating-linear-gradient(90deg,#fafafa_0_1px,transparent_1px_24px)] bg-zinc-100/60 p-3 sm:p-5">
          <div
            className={`relative overflow-hidden bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_12px_32px_-12px_rgba(0,0,0,0.18)] transition-[width] duration-300 ${
              device === "mobile" ? "w-[390px] max-w-full rounded-[28px]" : "w-full rounded-lg"
            }`}
          >
            {working && <div className="absolute inset-0 z-10 animate-pulse bg-white/40 motion-reduce:animate-none" aria-hidden />}
            <iframe title={copy.site.preview} srcDoc={html} sandbox="" className="h-full min-h-[480px] w-full border-0" />
          </div>
        </div>
      </section>

      {publishing && <PublishDialog copy={copy} project={project} onClose={() => setPublishing(false)} />}
    </div>
  );
}

function Bubble({ role, text }: { role: "user" | "agent"; text: string }) {
  return role === "user" ? (
    <div className="ml-8 rounded-xl rounded-br-sm bg-zinc-950 px-3 py-2 text-sm text-fixed-white">{text}</div>
  ) : (
    <div className="mr-6 rounded-xl rounded-bl-sm bg-zinc-100 px-3 py-2 text-sm text-zinc-800">{text}</div>
  );
}

function PublishDialog({ copy, project, onClose }: { copy: CommandCenterCopy; project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [domain, setDomain] = useState(`www.${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.it`);
  const [verifying, setVerifying] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="cc-pop m-auto w-[min(480px,calc(100vw-32px))] rounded-xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-2xl shadow-zinc-950/20 backdrop:bg-zinc-950/30"
      aria-labelledby="cc-pub-title"
    >
      <div className="flex items-center border-b border-zinc-100 px-5 py-4">
        <h3 id="cc-pub-title" className="text-sm font-semibold">{copy.site.publishTitle}</h3>
        <button type="button" onClick={onClose} className="ml-auto rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900" aria-label={copy.calendar.close}>
          <X size={16} />
        </button>
      </div>
      <div className="space-y-4 px-5 py-4">
        <label className="block">
          <span className="text-xs font-medium text-zinc-600">{copy.site.domainLabel}</span>
          <input
            value={domain}
            onChange={(e) => { setDomain(e.target.value); setVerifying(false); }}
            className="mt-1 w-full rounded-md border border-zinc-300 px-2.5 py-1.5 font-mono text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </label>
        <div>
          <p className="text-xs text-zinc-600">{copy.site.domainHint}</p>
          <table className="mt-2 w-full overflow-hidden rounded-md border border-zinc-200 text-left font-mono text-xs">
            <thead className="bg-zinc-50 text-zinc-500">
              <tr>
                <th className="px-2.5 py-1.5 font-medium">Type</th>
                <th className="px-2.5 py-1.5 font-medium">Name</th>
                <th className="px-2.5 py-1.5 font-medium">Value</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-zinc-200">
                <td className="px-2.5 py-1.5">CNAME</td>
                <td className="px-2.5 py-1.5">{domain.split(".")[0] || "www"}</td>
                <td className="px-2.5 py-1.5">sites.agentcloud.agency</td>
              </tr>
            </tbody>
          </table>
        </div>
        {verifying && (
          <p className="flex items-center gap-2 text-xs text-[#b45309]">
            <Loader2 size={12} className="animate-spin motion-reduce:animate-none" />
            {copy.site.pending}
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2 border-t border-zinc-100 px-5 py-3">
        <button type="button" className={btn.ghost} onClick={onClose}>{copy.calendar.close}</button>
        <button type="button" className={btn.primary} onClick={() => setVerifying(true)} disabled={!domain.includes(".")}>
          {copy.site.verify}
        </button>
      </div>
    </dialog>
  );
}
