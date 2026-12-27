"use client";

/**
 * Componenti dell'interfaccia agentica per la chat.
 *
 * Principio: ogni componente mostra SOLO informazioni operative (task,
 * strumenti, integrazioni, approvazioni, errori azionabili) — mai il
 * ragionamento interno del modello. Le card vivono inline nel flusso della
 * conversazione, con bordi sottili, angoli arrotondati e animazioni discrete.
 */
import { Fragment, useId, useState } from "react";
import {
 Check,
 ChevronDown,
 Circle,
 CircleAlert,
 CircleX,
 Loader2,
 Lock,
 Pause,
 Plug,
 ShieldAlert,
 X,
} from "@/components/icons";
import BrandLogo from "../BrandLogo";
import InlineConnectCard from "../InlineConnectCard";
import { useLanguage } from "../LanguageProvider";
import MarkdownText from "../MarkdownText";
import SkillIcon from "../skills/SkillIcon";
import {
 isConnectorTool,
 stepDurationSecs,
 summarizeSteps,
 type AgentStatus,
 type AgentStep,
} from "@/lib/agent-activity";
import { formatDuration } from "@/lib/format-duration";
import { stepDetailsCopy, stepFieldLabel } from "@/lib/i18n/step-details";
import LiveSeconds from "../chat/LiveSeconds";

/* ─── Status system ───────────────────────────────────────────────
 Stati: pending, running, completed, attention, failed, paused, approval.
 Gli stessi stati sono usati in tutta l'interfaccia. */

export function StatusDot({ status, size = 14 }: { status: AgentStatus; size?: number }) {
 switch (status) {
 case "completed":
 return <Check size={size} className="shrink-0 text-emerald-400" aria-hidden />;
 case "running":
 return (
 <span className="relative flex shrink-0" style={{ width: size, height: size }} aria-hidden>
 <Loader2 size={size} className="animate-spin text-brand-400" />
 </span>
 );
 case "failed":
 return <CircleX size={size} className="shrink-0 text-red-400" aria-hidden />;
 case "attention":
 return <CircleAlert size={size} className="shrink-0 text-amber-300" aria-hidden />;
 case "approval":
 return <Lock size={size} className="shrink-0 text-amber-300" aria-hidden />;
 case "paused":
 return <Pause size={size} className="shrink-0 text-[var(--ink-faint)]" aria-hidden />;
 default:
 return <Circle size={size} className="shrink-0 text-neutral-600" aria-hidden />;
 }
}

/* ─── Un passaggio: riga da aprire + dati usati dallo strumento ──── */

function StepDetails({ step }: { step: AgentStep }) {
 const { dict, locale } = useLanguage();
 const fields = step.fields ?? [];
 const plain = fields.filter((f) => !f.code);
 return (
 <div className="space-y-2.5 px-3 pb-3 ps-[34px] text-xs">
 {plain.length > 0 && (
 <>
 <p className="font-bold text-[var(--ink)]">{stepDetailsCopy(locale).details}</p>
 <dl className="grid grid-cols-[minmax(4rem,auto)_minmax(0,1fr)] gap-x-4 gap-y-1">
 {plain.map((f) => (
 <Fragment key={f.key}>
 <dt className="max-w-32 break-words text-[var(--ink-faint)]">{stepFieldLabel(f.key, locale)}</dt>
 <dd dir="auto" className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words text-[var(--ink-muted)]">{f.value}</dd>
 </Fragment>
 ))}
 </dl>
 </>
 )}
 {fields
 .filter((f) => f.code)
 .map((f) => (
 <pre
 key={f.key}
 dir="ltr"
 tabIndex={0}
 aria-label={step.label}
 className="max-h-60 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-line-hair surface-tint-soft p-3 font-mono leading-5 text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
 >
 {f.key === "command" && <span aria-hidden className="select-none text-[var(--ink-faint)]">$ </span>}
 {f.value}
 </pre>
 ))}
 {/* Passaggi salvati prima dei dettagli: resta il riassunto di una riga. */}
 {fields.length === 0 && step.detail && <p className="break-words text-[var(--ink-muted)]">{step.detail}</p>}
 {step.impact === "high" && <p className="text-[var(--ink-muted)]">{dict.chat.activity.modifiesData}</p>}
 </div>
 );
}

/** Con cosa lavora il passaggio: logo dell'app, icona della skill o presa per un connettore senza logo. */
function StepMark({ step }: { step: AgentStep }) {
 if (step.brand) return <BrandLogo slug={step.brand} size={14} className="shrink-0" />;
 if (step.skillIcon) return <SkillIcon icon={step.skillIcon} size={14} className="shrink-0 text-[var(--ink-muted)]" />;
 return <Plug size={14} aria-hidden className="shrink-0 text-[var(--ink-muted)]" />;
}

const hasMark = (step: AgentStep) => Boolean(step.brand || step.skillIcon) || isConnectorTool(step.tool);

function StepIcon({ step }: { step: AgentStep }) {
 return (
 <>
 {(step.status !== "completed" || !hasMark(step)) && <StatusDot status={step.status} />}
 {hasMark(step) && <StepMark step={step} />}
 </>
 );
}

function ToolStepRow({ step }: { step: AgentStep }) {
 const { dict } = useLanguage();
 const [open, setOpen] = useState(false);
 const panelId = useId();
 const duration = stepDurationSecs(step);
 const hasDetail = Boolean(step.fields?.length || step.detail) || step.impact === "high";
 const line = (
 <>
 <StepIcon step={step} />
 <span className={`min-w-0 truncate ${step.status === "failed" ? "text-red-300" : "text-[var(--ink-muted)]"}`}>
 {step.label}
 {step.detail && <span dir="auto" className="ms-1.5 font-semibold text-[var(--ink)]">{step.detail}</span>}
 </span>
 {hasDetail && (
 <ChevronDown
 size={13}
 aria-hidden
 className={`shrink-0 text-[var(--ink-faint)] transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
 />
 )}
 <span className="ms-auto flex shrink-0 items-center gap-2 ps-2 text-[11px] tabular-nums text-[var(--ink-faint)]">
 {step.impact === "high" && (
 <ShieldAlert size={13} role="img" aria-label={dict.chat.activity.highImpact} className="text-amber-300" />
 )}
 {step.status === "running" ? <LiveSeconds since={step.startedAt} /> : duration}
 </span>
 </>
 );
 const rowClass = "flex min-h-[40px] w-full items-center gap-2 px-3 py-2 text-start text-[13px]";
 return (
 <li>
 {hasDetail ? (
 <button
 type="button"
 onClick={() => setOpen((v) => !v)}
 aria-expanded={open}
 aria-controls={open ? panelId : undefined}
 className={`${rowClass} transition-colors hover:surface-tint-soft-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500`}
 >
 {line}
 </button>
 ) : (
 <div className={rowClass}>{line}</div>
 )}
 {open && hasDetail && (
 <div id={panelId}>
 <StepDetails step={step} />
 </div>
 )}
 </li>
 );
}

/* ─── Card di approvazione connessione ────────────────────────────
 Quando appare: l'agente chiede di collegare un'integrazione (evento
 `connection` o tool `request_integration_connect`).
 Contiene: azione, motivo, integrazione, conseguenze, Autorizza, Annulla. */

export function ApprovalCard({ step }: { step: AgentStep }) {
 const { dict } = useLanguage();
 const [dismissed, setDismissed] = useState(false);
 const provider = step.provider ?? "";
 if (dismissed) {
 return (
 <p className="my-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-faint)]">
 <X size={12} aria-hidden />
 {dict.chat.activity.approvalDismissed}
 </p>
 );
 }
 return (
 <div
 role="group"
 aria-label={dict.chat.activity.approvalTitle}
 className="my-3 rounded-2xl border border-amber-400/25 bg-amber-500/[0.06] p-4"
 >
 <p className="flex items-center gap-1.5 text-sm font-bold text-amber-200">
 <Lock size={14} className="shrink-0" aria-hidden />
 {dict.chat.activity.approvalTitle}
 </p>
 <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-quiet)]">
 {dict.chat.activity.approvalDesc.replace("{provider}", step.label)}
 </p>
 <div className="mt-2 flex items-center gap-2 text-xs text-[var(--ink-muted)]">
 <Plug size={12} className="shrink-0 text-[var(--ink-faint)]" aria-hidden />
 <span>{dict.chat.activity.approvalConsequence}</span>
 </div>
 <InlineConnectCard provider={provider} />
 <button
 type="button"
 onClick={() => setDismissed(true)}
 className="mt-1 min-h-[44px] rounded-full px-4 py-2 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
 >
 {dict.chat.activity.cancel}
 </button>
 </div>
 );
}

/* ─── Passaggi annidati ────────────────────────────────────────────
 Tre livelli: una riga che dice cosa sta facendo (o ha fatto) l'agente, i
 passaggi dentro, i dati usati dentro ogni passaggio. Tutto chiuso finché
 l'utente non apre; si apre da solo se un passaggio non riesce. Le
 autorizzazioni restano sempre visibili. */

export function ActivityFeed({ steps }: { steps: AgentStep[] }) {
 const { dict } = useLanguage();
 const [choice, setChoice] = useState<boolean | null>(null);
 const panelId = useId();
 if (steps.length === 0) return null;
 const toolSteps = steps.filter((s) => s.status !== "approval");
 const approvalSteps = steps.filter((s) => s.status === "approval");
 const running = toolSteps.findLast((s) => s.status === "running");
 const failed = toolSteps.some((s) => s.status === "failed");
 const open = choice ?? failed;
 // Riga chiusa: l'app in uso adesso, poi tutte quelle usate (una volta sola).
 const marks = (running ? [running] : toolSteps)
 .filter(hasMark)
 .filter((s, i, all) => all.findIndex((o) => (o.brand ?? o.skillIcon) === (s.brand ?? s.skillIcon)) === i)
 .slice(0, 4);
 const workedMs = toolSteps.reduce((sum, s) => sum + (s.endedAt ? s.endedAt - s.startedAt : 0), 0);
 return (
 <div className="my-2">
 {toolSteps.length > 0 && (
 <button
 type="button"
 onClick={() => setChoice(!open)}
 aria-expanded={open}
 aria-controls={open ? panelId : undefined}
 className="flex min-h-[36px] max-w-full items-center gap-2 rounded-lg text-start text-sm text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
 >
 {(running || failed) && <StatusDot status={running ? "running" : "failed"} />}
 {marks.length > 0 && (
 <span aria-hidden className="flex shrink-0 items-center gap-1.5">
 {marks.map((s) => (
 <StepMark key={s.id} step={s} />
 ))}
 </span>
 )}
 <span role="status" className="min-w-0 truncate">
 {running ? running.label : summarizeSteps(toolSteps)}
 </span>
 <span className="shrink-0 text-xs tabular-nums text-[var(--ink-faint)]">
 {/* Riparte dal lavoro già fatto: l'attesa di una conferma non conta. */}
 {running ? (
 <LiveSeconds key={running.id} since={running.startedAt - workedMs} />
 ) : (
 workedMs >= 100 && formatDuration(workedMs)
 )}
 </span>
 <ChevronDown
 size={14}
 aria-hidden
 className={`shrink-0 text-[var(--ink-faint)] transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
 />
 </button>
 )}
 {open && toolSteps.length > 0 && (
 <ul
 id={panelId}
 aria-label={dict.chat.activity.title.replace("{count}", String(toolSteps.length))}
 className="mt-1.5 divide-y divide-[var(--line-hair)] overflow-hidden rounded-xl border border-line-hair"
 >
 {toolSteps.map((s) => (
 <ToolStepRow key={s.id} step={s} />
 ))}
 </ul>
 )}
 {approvalSteps.map((s) => (
 <ApprovalCard key={s.id} step={s} />
 ))}
 </div>
 );
}

/* ─── Errore azionabile ───────────────────────────────────────────
 Appare al posto della risposta quando la generazione fallisce.
 Contiene: cosa è successo, perché (se noto), cosa fare ora. */

export function AgentErrorCard({ message, supportEmail }: { message: string; supportEmail: string }) {
 const { dict } = useLanguage();
 return (
 <div
 role="alert"
 className="my-1 rounded-2xl border border-red-500/25 bg-red-500/[0.06] p-4"
 >
 <p className="flex items-center gap-1.5 text-sm font-bold text-red-300">
 <CircleX size={15} className="shrink-0" aria-hidden />
 {dict.chat.activity.errorTitle}
 </p>
 {/* Il messaggio d'errore arriva dal modello e può contenere markdown
 (**grassetto**, elenchi): non va mai mostrato come testo grezzo. */}
 <div className="mt-1 text-[13px] leading-relaxed text-[var(--ink-quiet)] [&_p:last-child]:mb-0">
 <MarkdownText text={message} />
 </div>
 <div className="mt-3 flex flex-wrap gap-2">
 <a
 href={`mailto:${supportEmail}`}
 className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full surface-tint-soft px-4 py-2 text-xs font-bold text-[var(--ink)] hover:surface-tint-strong-hover transition-colors"
 >
 {dict.chat.activity.contactSupport}
 </a>
 </div>
 </div>
 );
}
