/**
 * Scrittura di una skill utente, con isolamento fra account.
 *
 * Perché è un modulo e non codice dentro la route: la regola che conta è
 * "non sovrascrivere mai una riga che non è dell'utente", e va verificata in
 * isolamento. La route fa parsing e validazione del pacchetto; qui c'è solo la
 * decisione insert/update, con un client iniettabile.
 *
 * Il client usato dalla route è service-role (bypassa la RLS): la difesa non
 * può essere la RLS, deve essere questo codice. Per questo l'update avviene
 * solo se `account_id` e `owner` corrispondono all'utente.
 *
 * Fase 2: qui viene salvato anche il CORPO della SKILL.md (`body_md`) e la sua
 * impronta (`content_hash`). Se le colonne non esistono (migration Fase 1 non
 * applicata) la scrittura fallisce con `reason: "schema"`: accettare la skill e
 * perderne le istruzioni produrrebbe un agente che crede di avere una
 * competenza e non ha nulla da seguire. Meglio dirlo.
 */

import type { createAdminClient } from "@/lib/supabase/admin";
import { isMissingColumnError } from "@/lib/supabase/errors";
import { hashSkillBody, normalizeSkillBody, skillBodyBytes } from "./content";
import { LIMITS, type ValidatedSkill } from "./validate";

type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

export type SaveOutcome =
  | { ok: true; slug: string; renamed: boolean }
  | { ok: false; error: string; reason: "schema" | "write" };

export type SkillAgentTarget =
  | { target: "installed" | "all"; agentSlug?: null }
  | { target: "agent"; agentSlug: string };

type AttemptOutcome =
  | { ok: true }
  | { ok: false; conflict: boolean; error: string; reason: "schema" | "write" };

/**
 * Salva la skill senza mai sovrascrivere una riga che non è dell'utente.
 *
 * Perché non `upsert(..., { onConflict: "slug" })`: la route usa il client
 * service-role, che bypassa la RLS. Con `upsert` un upload con lo slug di una
 * skill ufficiale finiva per aggiornare quella riga (owner, descrizione,
 * permessi), cioè chiunque poteva riscrivere il catalogo pubblico. Qui la
 * riga esistente si aggiorna solo se è già dell'utente; altrimenti si crea
 * uno slug scoped all'account.
 */
export async function saveUserSkill(
  admin: AdminClient,
  accountId: string,
  skill: ValidatedSkill,
  assignment: SkillAgentTarget = { target: "installed" },
): Promise<SaveOutcome> {
  const body = normalizeSkillBody(skill.body);
  // Il validatore ha già imposto il limite in byte sul file; il corpo
  // normalizzato può solo accorciarsi. Il controllo resta perché il DB ha lo
  // stesso CHECK: meglio un errore chiaro qui che un 400 opaco da Postgres.
  if (skillBodyBytes(body) > LIMITS.maxSkillMdBytes) {
    return { ok: false, error: "body too large", reason: "write" };
  }
  const contentHash = await hashSkillBody(body);

  // Metadati comuni a insert e update. `downloads` NON sta qui: un re-upload
  // è una modifica della skill, non un azzeramento del contatore.
  const base = {
    name: skill.name,
    description: skill.description,
    version: skill.version,
    locale: skill.locale,
    owner: "user",
    risk_level: skill.risk,
    permissions: skill.permissions,
    account_id: accountId,
  };

  // Campi delle migration Skills: la scrittura deve fallire se il corpo o il
  // target non sono persistibili, altrimenti l'agente mostrerebbe una skill vuota.
  const skillFields = {
    body_md: body,
    content_hash: contentHash,
    scope: "user",
    status: "published",
    created_by: accountId,
    agent_target: assignment.target,
    agent_slug: assignment.target === "agent" ? assignment.agentSlug : null,
  };

  /** UPDATE di una riga già dell'utente. */
  async function updateRow(id: string): Promise<AttemptOutcome> {
    const { error } = await admin
      .from("skills")
      .update({ ...base, ...skillFields })
      .eq("id", id);
    if (!error) return { ok: true };
    if (!isMissingColumnError(error)) {
      return { ok: false, conflict: false, error: error.message, reason: "write" };
    }
    return {
      ok: false,
      conflict: false,
      error:
        "Lo schema Skills non è aggiornato: applica supabase/schema-skills-separation.sql e supabase/schema-skills-agent-target.sql",
      reason: "schema",
    };
  }

  /** INSERT di una skill nuova. */
  async function insertRow(
    slug: string,
  ): Promise<AttemptOutcome> {
    const insert = {
      ...base,
      ...skillFields,
      slug,
      downloads: 0,
      published_at: new Date().toISOString(),
    };
    const { error } = await admin.from("skills").insert(insert);
    if (!error) return { ok: true };
    if (isMissingColumnError(error)) {
      return {
        ok: false,
        conflict: false,
        error:
          "Lo schema Skills non è aggiornato: applica supabase/schema-skills-separation.sql e supabase/schema-skills-agent-target.sql",
        reason: "schema",
      };
    }
    // 23505 = unique violation: può essere una corsa o lo slug scoped occupato.
    return {
      ok: false,
      conflict: error.code === "23505",
      error: error.message,
      reason: "write",
    };
  }

  /** Prova a salvare su uno slug: aggiorna se è dell'utente, altrimenti segnala conflitto. */
  async function attempt(slug: string): Promise<AttemptOutcome> {
    const { data: existing, error: lookupError } = await admin
      .from("skills")
      .select("id, account_id, owner")
      .eq("slug", slug)
      .maybeSingle();

    if (lookupError) {
      return {
        ok: false,
        conflict: false,
        error: lookupError.message,
        reason: "write",
      };
    }

    if (existing && existing.account_id === accountId && existing.owner === "user") {
      return updateRow(existing.id);
    }

    if (existing) {
      // Slug di un altro account o del catalogo ufficiale: non si tocca.
      return { ok: false, conflict: true, error: "slug already in use", reason: "write" };
    }

    return insertRow(slug);
  }

  const primary = await attempt(skill.slug);
  if (primary.ok) {
    return { ok: true, slug: skill.slug, renamed: false };
  }
  if (primary.reason === "schema") {
    return { ok: false, error: primary.error, reason: "schema" };
  }
  if (!primary.conflict) {
    return { ok: false, error: primary.error, reason: "write" };
  }

  const scoped = `${skill.slug}-${accountId.slice(0, 8)}`;
  const fallback = await attempt(scoped);
  if (fallback.ok) {
    return { ok: true, slug: scoped, renamed: true };
  }
  if (fallback.reason === "schema") {
    return { ok: false, error: fallback.error, reason: "schema" };
  }
  // Collisione rara anche sullo slug scoped: un suffisso casuale evita di
  // bloccare l'upload per un dettaglio che l'utente non può controllare.
  if (!fallback.conflict) {
    return { ok: false, error: fallback.error, reason: "write" };
  }

  const random = `${scoped}-${crypto.randomUUID().slice(0, 8)}`;
  const last = await attempt(random);
  return last.ok
    ? { ok: true, slug: random, renamed: true }
    : { ok: false, error: last.error, reason: last.reason };
}
