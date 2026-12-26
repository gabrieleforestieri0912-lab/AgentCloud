"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  FileCheck2,
  Eye,
  Lock,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "@/components/icons";
import type { Locale } from "@/lib/i18n/constants";
import type { SkillsDictionary } from "@/lib/i18n/skills";

type UploadState =
  | { status: "idle" }
  | { status: "uploading" }
  | {
      status: "done";
      skill: { slug: string; name: string; description: string; risk_level: string };
      files: { path: string; bytes: number }[];
      warnings: string[];
      renamed: boolean;
    }
  | { status: "error"; issues: string[] };

type Props = {
  signedIn: boolean;
  dict: SkillsDictionary;
  locale: Locale;
  agents: { slug: string; name: string }[];
};

export default function SkillUploader({ signedIn, dict, locale, agents }: Props) {
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const [dragging, setDragging] = useState(false);
  const [mode, setMode] = useState<"create" | "upload">("create");
  const [target, setTarget] = useState("all");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [instructions, setInstructions] = useState("");
  const [risk, setRisk] = useState("low");
  const inputRef = useRef<HTMLInputElement>(null);

  const assignment = useCallback(
    (form: FormData) => {
      if (target === "all") {
        form.append("agent_target", "all");
      } else {
        form.append("agent_target", "agent");
        form.append("agent_slug", target);
      }
    },
    [target],
  );

  const readResponse = useCallback(
    async (res: Response) => {
      const data = (await res.json()) as {
        error?: string;
        issues?: string[];
        skill?: { slug: string; name: string; description: string; risk_level: string };
        files?: { path: string; bytes: number }[];
        warnings?: string[];
        renamed?: boolean;
      };
      if (!res.ok || !data.skill) {
        setState({
          status: "error",
          issues: data.issues?.length ? data.issues : [data.error ?? dict.uploadError],
        });
        return;
      }
      setState({
        status: "done",
        skill: data.skill,
        files: data.files ?? [],
        warnings: data.warnings ?? [],
        renamed: Boolean(data.renamed),
      });
    },
    [dict.uploadError],
  );

  const upload = useCallback(
    async (file: File) => {
      setState({ status: "uploading" });
      try {
        const form = new FormData();
        form.append("file", file);
        assignment(form);
        await readResponse(await fetch("/api/skills/upload", { method: "POST", body: form }));
      } catch {
        setState({ status: "error", issues: [dict.uploadError] });
      }
    },
    [assignment, dict.uploadError, readResponse],
  );

  async function createSkill(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ status: "uploading" });
    try {
      const res = await fetch("/api/skills/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          description,
          instructions,
          risk_level: risk,
          locale,
          agent_target: target === "all" ? "all" : "agent",
          ...(target === "all" ? {} : { agent_slug: target }),
        }),
      });
      await readResponse(res);
    } catch {
      setState({ status: "error", issues: [dict.uploadError] });
    }
  }

  function onDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!signedIn) return;
    const file = event.dataTransfer.files?.[0];
    if (file) void upload(file);
  }

  if (!signedIn) {
    return (
      <section className="rounded-2xl border border-line-hair surface-raised p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
          <Plus size={16} className="text-brand-400" />
          {dict.createSkillTitle}
        </h2>
        <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{dict.createSkillBody}</p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-xl border border-line-hair surface-tint-faint px-4 py-3 text-sm text-[var(--ink-muted)]">
          <Lock size={14} />
          {dict.uploadRequiresLogin}
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-line-hair surface-raised p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
            <Plus size={16} className="text-brand-400" />
            {dict.createSkillTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--ink-muted)]">
            {dict.createSkillBody}
          </p>
        </div>
        <Link
          href="/docs/skills"
          className="inline-flex items-center gap-1.5 rounded-full border border-line surface-sunken px-3.5 py-1.5 text-xs font-bold text-[var(--ink-emphasis)] transition-colors hover:surface-hover-chip hover:text-[var(--ink)]"
        >
          {dict.templateDownload}
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={dict.createSkillTitle}>
        {(["create", "upload"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            onClick={() => {
              setMode(value);
              setState({ status: "idle" });
            }}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              mode === value
                ? "bg-brand-500 text-[var(--ink)]"
                : "border border-line surface-sunken text-[var(--ink-quiet)] hover:surface-hover-chip"
            }`}
          >
            {value === "create" ? dict.createTab : dict.uploadTab}
          </button>
        ))}
      </div>

      <label className="mt-5 block">
        <span className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)]">
          {dict.targetScope}
        </span>
        <select
          value={target}
          onChange={(event) => setTarget(event.target.value)}
          className="w-full rounded-xl border border-line surface-raised px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-brand-500/50"
        >
          <option value="all">{dict.targetAll}</option>
          {agents.map((agent) => (
            <option key={agent.slug} value={agent.slug}>
              {dict.targetAgent}: {agent.name}
            </option>
          ))}
        </select>
      </label>
      {agents.length === 0 && (
        <p className="mt-2 text-xs text-[var(--ink-faint)]">{dict.targetNoAgents}</p>
      )}

      {mode === "create" ? (
        <form onSubmit={createSkill} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)]">
                {dict.skillName}
              </span>
              <input
                required
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl border border-line surface-raised px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-brand-500/50"
              />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)]">
                {dict.skillSlug}
              </span>
              <input
                required
                maxLength={64}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                className="w-full rounded-xl border border-line surface-raised px-3 py-2.5 font-mono text-sm text-[var(--ink)] outline-none focus:border-brand-500/50"
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)]">
              {dict.skillDescription}
            </span>
            <textarea
              required
              rows={2}
              maxLength={1000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full rounded-xl border border-line surface-raised px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-brand-500/50"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)]">
              {dict.skillInstructions}
            </span>
            <textarea
              required
              rows={10}
              maxLength={256 * 1024}
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              className="w-full rounded-xl border border-line surface-raised px-3 py-2.5 font-mono text-sm leading-6 text-[var(--ink)] outline-none focus:border-brand-500/50"
            />
          </label>
          <label className="block sm:max-w-xs">
            <span className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)]">
              {dict.skillRisk}
            </span>
            <select
              value={risk}
              onChange={(event) => setRisk(event.target.value)}
              className="w-full rounded-xl border border-line surface-raised px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-brand-500/50"
            >
              <option value="low">{dict.riskLow}</option>
              <option value="medium">{dict.riskMedium}</option>
              <option value="high">{dict.riskHigh}</option>
            </select>
          </label>
          <button
            type="submit"
            disabled={state.status === "uploading"}
            className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400 disabled:opacity-50"
          >
            <Plus size={14} />
            {dict.createButton}
          </button>
        </form>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`mt-5 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
            dragging ? "border-brand-500/50 bg-brand-500/5" : "border-line surface-tint-faint"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".zip,application/zip"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
              event.target.value = "";
            }}
          />
          <p className="text-sm text-[var(--ink-muted)]">
            {dict.uploadDropzone}{" "}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="font-bold text-brand-400 underline underline-offset-2 transition-colors hover:text-brand-300"
            >
              {dict.uploadChoose}
            </button>
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-neutral-600">
            <Lock size={11} />
            {dict.uploadPrivateNote}
          </p>
        </div>
      )}

      {state.status === "uploading" && (
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-[var(--ink-muted)]">
          <Loader2 size={14} className="animate-spin" />
          {dict.uploadValidating}
        </p>
      )}

      {state.status === "error" && (
        <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-red-300">
            <AlertTriangle size={14} />
            {dict.uploadError}
          </p>
          <ul className="mt-2 space-y-1">
            {state.issues.map((issue, index) => (
              <li key={index} className="text-xs leading-5 text-red-200/80">
                {issue}
              </li>
            ))}
          </ul>
        </div>
      )}

      {state.status === "done" && (
        <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-emerald-300">
            <FileCheck2 size={14} />
            {dict.uploadSuccess}: {state.skill.name}
          </p>
          <p className="mt-1 font-mono text-[11px] text-emerald-200/70">{state.skill.slug}</p>
          <p className="mt-1 text-xs font-semibold text-emerald-200/80">
            {target === "all"
              ? dict.globalSkillBadge
              : `${dict.agentSkillBadge} ${agents.find((agent) => agent.slug === target)?.name ?? target}`}
          </p>
          {state.renamed && (
            <p className="mt-2 text-xs text-amber-300">{dict.uploadRenamed}</p>
          )}
          <div className="mt-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold text-[var(--ink-faint)]">
              <Eye size={11} />
              {dict.uploadPreview}
            </p>
            <p className="mt-1 text-sm leading-6 text-[var(--ink-quiet)]">{state.skill.description}</p>
          </div>
          {state.files.length > 0 && (
            <div className="mt-3">
              <p className="text-[10px] font-bold text-[var(--ink-faint)]">{dict.uploadFiles}</p>
              <ul className="mt-1 space-y-0.5">
                {state.files.map((file) => (
                  <li key={file.path} className="font-mono text-[11px] text-[var(--ink-muted)]">
                    {file.path}{" "}
                    <span className="text-neutral-600">({formatBytes(file.bytes)})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {state.warnings.length > 0 && (
            <div className="mt-3">
              <p className="text-[10px] font-bold text-amber-400/80">{dict.uploadWarnings}</p>
              <ul className="mt-1 space-y-0.5">
                {state.warnings.map((warning, index) => (
                  <li key={index} className="text-[11px] leading-5 text-amber-200/80">
                    {warning}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            type="button"
            onClick={() => setState({ status: "idle" })}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          >
            <Trash2 size={12} />
            {dict.uploadClear}
          </button>
        </div>
      )}
    </section>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
