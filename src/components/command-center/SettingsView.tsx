"use client";

import { Check } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import type { CommandCenterCopy } from "@/lib/i18n/command-center";
import type { Project } from "@/lib/command-center/mock";
import { INTEGRATION_LABEL, IntegrationIcon, btn, panel } from "./ui";

export default function SettingsView({ copy, project }: { copy: CommandCenterCopy; project: Project }) {
  const { locale } = useLanguage();
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={`${panel} p-5`}>
        <h2 className="text-sm font-semibold">{copy.settings.brand}</h2>
        <div className="mt-4 text-xs font-medium text-zinc-500">{copy.settings.palette}</div>
        <div className="mt-2 flex overflow-hidden rounded-lg ring-1 ring-zinc-200">
          {project.palette.map((c) => (
            <div key={c} className="flex h-16 flex-1 items-end p-1.5" style={{ background: c }}>
              <span className="rounded bg-white/85 px-1 font-mono text-[10px] text-zinc-700">{c}</span>
            </div>
          ))}
        </div>
        {project.tone && (
          <>
            <div className="mt-5 text-xs font-medium text-zinc-500">{copy.settings.tone}</div>
            <p className="mt-1 text-sm">{project.tone}</p>
          </>
        )}
        <div className="mt-5 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
          {copy.settings.credits}
          <div className="mt-1 text-xl font-semibold tabular-nums text-zinc-900">{new Intl.NumberFormat(locale).format(project.credits)}</div>
        </div>
      </section>
      <section className={panel}>
        <h2 className="border-b border-zinc-100 px-5 py-4 text-sm font-semibold">{copy.settings.integrations}</h2>
        <ul className="divide-y divide-zinc-100">
          {project.integrations.map((i) => (
            <li key={i.id} className="flex items-center gap-3 px-5 py-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white">
                <IntegrationIcon id={i.id} size={16} />
              </span>
              <span className="flex-1 text-sm">{INTEGRATION_LABEL[i.id]}</span>
              {i.connected ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15803d]">
                  <Check size={13} />
                  {copy.settings.connected}
                </span>
              ) : (
                <a href="/dashboard/connections" className={btn.ghost}>
                  {copy.settings.connect}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
