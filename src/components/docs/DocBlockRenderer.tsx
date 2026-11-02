"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Info,
  AlertTriangle,
  Lightbulb,
  Check,
  Copy,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import type { DocBlock, DocCallout, DocStepItem, DocTable } from "@/lib/docs";

function CalloutComponent({ callout }: { callout: DocCallout }) {
  const configs = {
    info: {
      border: "border-brand-500/30",
      bg: "bg-brand-500/10",
      iconColor: "text-brand-400",
      icon: Info,
      titleColor: "text-brand-300",
    },
    warning: {
      border: "border-amber-500/30",
      bg: "bg-amber-500/10",
      iconColor: "text-amber-400",
      icon: AlertTriangle,
      titleColor: "text-amber-300",
    },
    tip: {
      border: "border-emerald-500/30",
      bg: "bg-emerald-500/10",
      iconColor: "text-emerald-400",
      icon: Lightbulb,
      titleColor: "text-emerald-300",
    },
  }[callout.type];

  const Icon = configs.icon;

  return (
    <div
      className={`my-6 rounded-2xl border p-4 sm:p-5 ${configs.border} ${configs.bg}`}
    >
      <div className="flex items-start gap-3">
        <Icon size={18} className={`mt-0.5 shrink-0 ${configs.iconColor}`} />
        <div className="space-y-1">
          {callout.title && (
            <h5 className={`text-sm font-bold ${configs.titleColor}`}>
              {callout.title}
            </h5>
          )}
          <p className="text-sm leading-relaxed text-neutral-300">
            {callout.content}
          </p>
        </div>
      </div>
    </div>
  );
}

function CodeBlockComponent({
  code,
  language,
  filename,
}: {
  code: string;
  language?: string;
  filename?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/90 shadow-lg">
      <div className="flex items-center justify-between border-b border-white/5 bg-white/5 px-4 py-2">
        <span className="font-mono text-xs text-neutral-400">
          {filename || language || "Code"}
        </span>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-neutral-300 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="Copy code block"
        >
          {copied ? (
            <>
              <Check size={13} className="text-emerald-400" />
              <span className="text-emerald-400 font-semibold">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4">
        <pre className="font-mono text-xs leading-relaxed text-neutral-200">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

function StepsComponent({ steps }: { steps: DocStepItem[] }) {
  return (
    <ol className="my-6 space-y-4">
      {steps.map((step, i) => (
        <li
          key={step.title}
          className="rounded-2xl border border-white/5 bg-neutral-900/60 p-5 transition-colors hover:border-white/10"
        >
          <div className="flex items-start gap-3.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white shadow-sm shadow-brand-500/50">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <h4 className="text-base font-bold text-white">{step.title}</h4>
              <p className="mt-1 text-sm leading-relaxed text-neutral-300">
                {step.body}
              </p>
              {step.code && (
                <div className="mt-3">
                  <CodeBlockComponent code={step.code} />
                </div>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

function TableComponent({ table }: { table: DocTable }) {
  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-white/10">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-neutral-300">
          <thead className="border-b border-white/10 bg-white/5 text-xs font-bold uppercase tracking-wider text-neutral-200">
            <tr>
              {table.headers.map((h, i) => (
                <th key={i} className="px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-neutral-900/40">
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-white/5 transition-colors">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-4 py-3 font-medium">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DocBlockRenderer({ blocks }: { blocks: DocBlock[] }) {
  return (
    <div className="space-y-4 text-neutral-300">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p key={idx} className="text-base leading-relaxed text-neutral-300">
                {block.text}
              </p>
            );

          case "heading": {
            const Tag = block.level === 2 ? "h2" : "h3";
            const classes =
              block.level === 2
                ? "mt-10 mb-4 text-2xl font-bold tracking-tight text-white scroll-mt-24 border-b border-white/10 pb-2"
                : "mt-8 mb-3 text-lg font-bold text-white scroll-mt-24";
            return (
              <Tag key={idx} id={block.id} className={classes}>
                <a
                  href={`#${block.id}`}
                  className="group inline-flex items-center gap-2 text-inherit hover:text-brand-300"
                >
                  <span>{block.title}</span>
                  <span className="opacity-0 group-hover:opacity-100 text-neutral-500 text-sm">
                    #
                  </span>
                </a>
              </Tag>
            );
          }

          case "callout":
            return <CalloutComponent key={idx} callout={block.callout} />;

          case "steps":
            return <StepsComponent key={idx} steps={block.steps} />;

          case "code":
            return (
              <CodeBlockComponent
                key={idx}
                code={block.code}
                language={block.language}
                filename={block.filename}
              />
            );

          case "table":
            return <TableComponent key={idx} table={block.table} />;

          case "list":
            return (
              <ul key={idx} className="my-4 list-disc space-y-2 pl-5 text-sm text-neutral-300">
                {block.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            );

          case "integrations":
            return (
              <div key={idx} className="my-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {block.items.map((item) => (
                  <div
                    key={item.slug}
                    className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-white">
                          {item.name}
                        </h4>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            item.status === "available"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          {item.status === "available" ? "Active" : "Coming soon"}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-neutral-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}

