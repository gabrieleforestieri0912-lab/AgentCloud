import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown>;
const db = vi.hoisted(() => ({ tables: {} as Record<string, Record<string, unknown>[]>, owned: [] as string[] }));

/** Finto client Supabase: filtra davvero, così i test vedono anche gli errori di appartenenza. */
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from(table: string) {
      const rows = (db.tables[table] ??= []);
      const filters: Array<(r: Row) => boolean> = [];
      let op: "select" | "delete" = "select";
      let result: Row[] | null = null;
      const run = () => {
        const hit = result ?? rows.filter((r) => filters.every((f) => f(r)));
        if (op === "delete") db.tables[table] = rows.filter((r) => !hit.includes(r));
        return { data: hit, count: hit.length, error: null };
      };
      const add = (value: Row | Row[]) => {
        result = [value].flat().map((v) => ({
          id: `${String(rows.length + 1).padStart(8, "a")}-0000-4000-8000-000000000000`,
          created_at: new Date().toISOString(),
          ...v,
        }));
        rows.push(...result);
      };
      const q = {
        select: () => q,
        order: () => q,
        limit: () => q,
        eq: (k: string, v: unknown) => (filters.push((r) => r[k] === v), q),
        in: (k: string, v: unknown[]) => (filters.push((r) => v.includes(r[k])), q),
        insert: (v: Row) => (add(v), q),
        upsert: (v: Row[]) => (add(v), q),
        delete: () => ((op = "delete"), q),
        single: async () => ({ data: run().data[0] ?? null, error: null }),
        maybeSingle: async () => ({ data: run().data[0] ?? null, error: null }),
        then: (resolve: (v: unknown) => unknown) => Promise.resolve(run()).then(resolve),
      };
      return q;
    },
  }),
}));
vi.mock("./ownership", () => ({ getOwnedAgentSlugs: async () => db.owned }));

import { catalogPluginsForAgent, SKILL_PLUGINS } from "@/lib/skills/catalog";
import { executeAccountTool, matchByName, schedulePreview } from "./account-tools";
import { instructionsBlockFor } from "./instructions";
import { toolRequiresConfirmation } from "./tool-confirmation";

const ctx = { userId: "u1", tenantId: "u1", timezone: "Europe/Rome" };
const agent = SKILL_PLUGINS.flatMap((p) => p.agents)[0].slug;

beforeEach(() => {
  db.tables = {};
  db.owned = [agent];
});

describe("istruzioni dalla chat", () => {
  it("salva, non duplica, arriva a tutti gli agenti dell'utente e si toglie", async () => {
    expect(await executeAccountTool("save_instruction", { instruction: "Rispondi sempre breve" }, ctx)).toMatch(/^Saved/);
    expect(await executeAccountTool("save_instruction", { instruction: "rispondi  sempre breve" }, ctx)).toMatch(/^Already/);
    const block = await instructionsBlockFor("u1");
    expect(block).toContain("Rispondi sempre breve");
    expect(await instructionsBlockFor("u2")).toBe("");

    const id = /\((\w{8})\)/.exec(block)![1];
    expect(await executeAccountTool("forget_instruction", { id }, { ...ctx, userId: "u2" })).toMatch(/^Not removed/);
    expect(await executeAccountTool("forget_instruction", { id: `(${id})` }, ctx)).toMatch(/^Removed/);
    expect(await instructionsBlockFor("u1")).toBe("");
  });

  it("rifiuta segreti, chat Ghost e ospiti", async () => {
    const instruction = "La chiave è sk-proj-abcdefghijklmnopqrstuvwxyz123456";
    expect(await executeAccountTool("save_instruction", { instruction }, ctx)).toContain("password, key");
    expect(await executeAccountTool("save_instruction", { instruction: "x" }, { ...ctx, ephemeral: true })).toMatch(/^Not done/);
    expect(await executeAccountTool("save_instruction", { instruction: "x" }, { ...ctx, userId: "anonymous" })).toMatch(/^Not done/);
    expect(db.tables.agent_memory_items ?? []).toEqual([]);
  });
});

describe("azioni pianificate dalla chat", () => {
  const input = { name: "Report", instructions: "Prepara il report", cron: "0 9 * * 1" };

  it("chiede conferma e usa l'agente dell'utente e il suo fuso orario", async () => {
    expect(toolRequiresConfirmation("create_schedule")).toBe(true);
    db.tables.user_agents = [{ user_id: "u1", agent_slug: agent, status: "active" }];
    expect(await executeAccountTool("create_schedule", input, ctx)).toMatch(/^Created "Report"/);
    expect(db.tables.agent_schedules[0]).toMatchObject({ tenant_id: "u1", agent_slug: agent, timezone: "Europe/Rome" });
  });

  it("non crea nulla per un agente non posseduto", async () => {
    expect(await executeAccountTool("create_schedule", { ...input, agent: "agente-inesistente" }, ctx)).toMatch(/^Not done/);
    db.owned = [];
    expect(await executeAccountTool("create_schedule", input, ctx)).toMatch(/^Not done/);
    expect(db.tables.agent_schedules ?? []).toEqual([]);
  });

  it("la conferma mostra le date vere e il testo; un cron sbagliato non la rompe", () => {
    const shown = schedulePreview(input, "Europe/Rome", "it");
    expect(shown.detail).toMatch(/^Report · lun .*09:00$/);
    expect(shown.preview).toContain("Prepara il report");
    expect(schedulePreview({ ...input, cron: "boh" }, "Europe/Rome", "it").preview).toContain("boh");
  });
});

describe("skill e plugin dalla chat", () => {
  const plugin = SKILL_PLUGINS[0];
  const defaults = catalogPluginsForAgent(agent).flatMap((p) => p.skills.map((s) => s.slug));

  it("la prima installazione conserva le skill consigliate", async () => {
    const extra = SKILL_PLUGINS.flatMap((p) => p.skills).find((s) => !defaults.includes(s.slug))!;
    db.tables.skills = [...defaults, extra.slug].map((slug) => ({ id: slug, slug, owner: "official", account_id: null }));
    expect(await executeAccountTool("install_skill", { name: extra.slug }, ctx)).toContain(extra.slug);
    const installed = db.tables.installed_skills.map((r) => r.skill_id);
    expect(installed.sort()).toEqual([...new Set([...defaults, extra.slug])].sort());
  });

  it("attiva un plugin intero e dice cosa manca", async () => {
    db.tables.skills = [{ id: "s1", slug: plugin.skills[0].slug, owner: "official", account_id: null }];
    const result = await executeAccountTool("install_skill", { name: plugin.name }, ctx);
    expect(result).toContain(plugin.skills[0].slug);
    if (plugin.skills.length > 1) expect(result).toContain("Not available yet");
  });

  it("non attiva le skill private di un altro account", async () => {
    db.tables.skills = [{ id: "s1", slug: plugin.skills[0].slug, owner: "user", account_id: "u2" }];
    expect(await executeAccountTool("install_skill", { name: plugin.skills[0].slug }, ctx)).toMatch(/^Not done/);
    expect(db.tables.installed_skills ?? []).toEqual([]);
  });

  it("un nome ambiguo non sceglie a caso", () => {
    const items = [{ slug: "a-x", name: "Report vendite" }, { slug: "b-x", name: "Report costi" }];
    expect(matchByName(items, "report")).toBeNull();
    expect(matchByName(items, "vendite")?.slug).toBe("a-x");
  });
});
