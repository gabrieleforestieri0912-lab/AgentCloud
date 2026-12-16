"use client";

/**
 * Stato del Command Center in anteprima: tutto in memoria, inizializzato dai
 * dati dimostrativi. Le azioni hanno già la forma delle API di Fase 2
 * (approva, metti in pausa, sposta, salva istruzioni), così le viste non
 * cambieranno quando arriveranno i dati veri.
 */
import { createContext, useCallback, useContext, useState } from "react";
import {
  INITIAL_SITE,
  mockActivity,
  mockEvents,
  mockInbox,
  mockProjects,
  type Activity,
  type AgentState,
  type CalendarEvent,
  type InboxMessage,
  type Lang,
  type Project,
  type SiteSpec,
} from "@/lib/command-center/mock";
import { applySiteRequest, type SiteReply } from "@/lib/command-center/site";
import type { Plan } from "@/lib/command-center/plan";

export type ChatLine = { role: "user" | "agent"; text: string };
export type SiteState = { versions: SiteSpec[]; current: number; chat: ChatLine[] };

type Data = {
  projects: Project[];
  activity: Activity[];
  inbox: InboxMessage[];
  events: CalendarEvent[];
  sites: Record<string, SiteState>;
};

function initialData(lang: Lang, now: number): Data {
  const projects = mockProjects(lang);
  return {
    projects,
    activity: mockActivity(lang, now),
    inbox: mockInbox(lang, now),
    events: mockEvents(lang, now),
    sites: Object.fromEntries(projects.map((p) => [p.id, { versions: [INITIAL_SITE], current: 0, chat: [] }])),
  };
}

let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${++seq}`;

function useStoreValue(lang: Lang, start: number) {
  const [data, setData] = useState(() => initialData(lang, start));
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  const notify = useCallback((text: string) => setToast({ id: Date.now(), text }), []);

  const patchAgent = useCallback(
    (pid: string, slug: string, patch: Partial<Project["agents"][number]>) =>
      setData((d) => ({
        ...d,
        projects: d.projects.map((p) =>
          p.id !== pid ? p : { ...p, agents: p.agents.map((a) => (a.slug === slug ? { ...a, ...patch } : a)) },
        ),
      })),
    [],
  );

  /** Aggiunge una voce al feed e ne restituisce l'id (per segnarla poi come fatta). */
  const addActivity = useCallback((a: Omit<Activity, "id" | "at">): string => {
    const id = uid("act");
    setData((d) => ({ ...d, activity: [{ ...a, id, at: Date.now() }, ...d.activity].slice(0, 60) }));
    return id;
  }, []);

  const finishActivity = useCallback(
    (id: string) => setData((d) => ({ ...d, activity: d.activity.map((a) => (a.id === id ? { ...a, status: "done" } : a)) })),
    [],
  );

  const markRead = useCallback(
    (id: string) => setData((d) => ({ ...d, inbox: d.inbox.map((m) => (m.id === id ? { ...m, read: true } : m)) })),
    [],
  );

  const saveDraft = useCallback(
    (id: string, draft: NonNullable<InboxMessage["draft"]>) =>
      setData((d) => ({ ...d, inbox: d.inbox.map((m) => (m.id === id ? { ...m, draft } : m)) })),
    [],
  );

  /** Approva: email "inviata" o modifica applicata al sito (nuova versione). */
  const approve = useCallback((id: string, doneText: string) => {
    setData((d) => {
      const msg = d.inbox.find((m) => m.id === id);
      if (!msg?.draft || msg.status !== "pending") return d;
      const isSite = msg.draft.target === "site";
      let sites = d.sites;
      if (isSite) {
        const s = d.sites[msg.projectId];
        const next = applySiteRequest(s.versions[s.current], "reviews hero").spec;
        sites = { ...d.sites, [msg.projectId]: { ...s, versions: [...s.versions, next], current: s.versions.length } };
      }
      return {
        ...d,
        sites,
        inbox: d.inbox.map((m) => (m.id === id ? { ...m, status: isSite ? "applied" : "sent", read: true } : m)),
        activity: [{ id: uid("act"), at: Date.now(), projectId: msg.projectId, agent: msg.agent, status: "done", text: doneText }, ...d.activity],
      };
    });
  }, []);

  const reject = useCallback(
    (id: string) => setData((d) => ({ ...d, inbox: d.inbox.map((m) => (m.id === id ? { ...m, status: "rejected", read: true } : m)) })),
    [],
  );

  const updateEvent = useCallback(
    (id: string, patch: Partial<CalendarEvent>) =>
      setData((d) => ({ ...d, events: d.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
    [],
  );

  const siteRequest = useCallback(
    (pid: string, text: string): SiteReply => {
      const s = data.sites[pid];
      const res = applySiteRequest(s.versions[s.current], text);
      const changed = JSON.stringify(res.spec) !== JSON.stringify(s.versions[s.current]);
      const versions = changed ? [...s.versions.slice(0, s.current + 1), res.spec] : s.versions;
      setData((d) => ({
        ...d,
        sites: { ...d.sites, [pid]: { ...d.sites[pid], versions, current: versions.length - 1, chat: [...d.sites[pid].chat, { role: "user", text }] } },
      }));
      return res.reply;
    },
    [data.sites],
  );

  const agentSays = useCallback(
    (pid: string, text: string) =>
      setData((d) => ({ ...d, sites: { ...d.sites, [pid]: { ...d.sites[pid], chat: [...d.sites[pid].chat, { role: "agent", text }] } } })),
    [],
  );

  const restoreVersion = useCallback(
    (pid: string, i: number) => setData((d) => ({ ...d, sites: { ...d.sites, [pid]: { ...d.sites[pid], current: i } } })),
    [],
  );

  const createProject = useCallback((plan: Plan, brief: string, fallbackName: string, createdText: string): string => {
    const id = uid("p");
    const project: Project = {
      id,
      name: plan.name || fallbackName,
      brief,
      color: "#2f6be0",
      palette: ["#0f172a", "#2f6be0", "#dbe7ff", "#f8fafc", "#16a34a"],
      tone: "",
      integrations: plan.integrations.map((i) => ({ id: i, connected: false })),
      agents: plan.agents.map((slug, i) => ({ slug, state: i === 0 ? "active" : "scheduled", autopilot: false, instructions: "" })),
      metrics: { carts: 0, cartsValue: 0, tickets: 0, hours: 0 },
      credits: 0,
    };
    setData((d) => ({
      ...d,
      projects: [...d.projects, project],
      sites: { ...d.sites, [id]: { versions: [INITIAL_SITE], current: 0, chat: [] } },
      activity: [
        { id: uid("act"), at: Date.now(), projectId: id, agent: plan.agents[0] ?? "web-store-architect", status: "done", text: createdText },
        ...d.activity,
      ],
    }));
    return id;
  }, []);

  /** Stato mostrato: "in attesa" se l'agente ha una bozza che aspetta il tuo OK. */
  const agentState = useCallback(
    (pid: string, slug: string, stored: Project["agents"][number]["state"]): AgentState => {
      if (stored === "paused") return "paused";
      const waiting = data.inbox.some(
        (m) => m.projectId === pid && m.agent === slug && m.draft && m.status === "pending",
      );
      return waiting ? "waiting" : stored;
    },
    [data.inbox],
  );

  return {
    lang,
    data,
    toast,
    notify,
    dismissToast: () => setToast(null),
    patchAgent,
    addActivity,
    finishActivity,
    markRead,
    saveDraft,
    approve,
    reject,
    updateEvent,
    siteRequest,
    agentSays,
    restoreVersion,
    createProject,
    agentState,
  };
}

export type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ lang, start, children }: { lang: Lang; start: number; children: React.ReactNode }) {
  return <Ctx.Provider value={useStoreValue(lang, start)}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}
