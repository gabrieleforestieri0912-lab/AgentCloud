"use client";

import { useState } from "react";
import { Pause, Play } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import type { CommandCenterCopy } from "@/lib/i18n/command-center";
import type { Project } from "@/lib/command-center/mock";
import { useStore } from "./store";
import { AgentAvatar, StatusBadge, Toggle, agentInfo, btn, panel } from "./ui";

export default function AgentsView({ copy, project }: { copy: CommandCenterCopy; project: Project }) {
  return (
    <div className="mx-auto max-w-4xl space-y-3">
      {project.agents.map((a) => (
        <AgentRow key={a.slug} copy={copy} project={project} slug={a.slug} />
      ))}
    </div>
  );
}

function AgentRow({ copy, project, slug }: { copy: CommandCenterCopy; project: Project; slug: string }) {
  const { locale } = useLanguage();
  const { patchAgent, agentState, notify } = useStore();
  const a = project.agents.find((x) => x.slug === slug)!;
  const info = agentInfo(slug, locale);
  const [text, setText] = useState(a.instructions);
  const paused = a.state === "paused";
  return (
    <section className={`${panel} p-4 sm:p-5`}>
      <div className="flex flex-wrap items-start gap-3">
        <AgentAvatar slug={slug} size={36} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold">{info?.name ?? slug}</h2>
            <StatusBadge state={agentState(project.id, slug, a.state)} copy={copy} />
          </div>
          {info && <p className="mt-1 line-clamp-2 text-sm text-zinc-500">{info.description}</p>}
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-zinc-600">
            <span className={a.autopilot ? "text-zinc-400" : "font-medium text-zinc-900"}>{copy.agents.askFirst}</span>
            <Toggle checked={a.autopilot} label={copy.agents.autopilot} onChange={(v) => patchAgent(project.id, slug, { autopilot: v })} />
            <span className={a.autopilot ? "font-medium text-zinc-900" : "text-zinc-400"}>{copy.agents.autopilot}</span>
          </label>
          <button
            type="button"
            className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
            aria-label={paused ? copy.agents.resume : copy.agents.pause}
            title={paused ? copy.agents.resume : copy.agents.pause}
            onClick={() => patchAgent(project.id, slug, { state: paused ? "active" : "paused" })}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
      </div>
      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          patchAgent(project.id, slug, { instructions: text });
          notify(copy.agents.saved);
        }}
      >
        <label className="flex-1">
          <span className="text-xs font-medium text-zinc-600">{copy.agents.instructions}</span>
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mt-1 w-full resize-none rounded-md border border-zinc-200 px-2.5 py-1.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </label>
        <button type="submit" className={btn.ghost} disabled={text === a.instructions}>
          {copy.calendar.save}
        </button>
      </form>
    </section>
  );
}
