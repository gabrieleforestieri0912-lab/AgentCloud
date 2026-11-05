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
 */

import type { createAdminClient } from "@/lib/supabase/admin";
import type { ValidatedSkill } from "./validate";

type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

export type SaveOutcome =
  | { ok: true; slug: string; renamed: boolean }
  | { ok: false; error: string };

type AttemptOutcome =
  | { ok: true }
  | { ok: false; conflict: boolean; error: string };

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
): Promise<SaveOutcome> {
  const base = {
    name: skill.name,
    description: skill.description,
    version: skill.version,
    locale: skill.locale,
    owner: "user",
    risk_level: skill.risk,
    permissions: skill.permissions,
    downloads: 0,
    account_id: accountId,
  };

  /** Prova a salvare su uno slug: aggiorna se è dell'utente, altrimenti segnala conflitto. */
  async function attempt(slug: string): Promise<AttemptOutcome> {
    const { data: existing, error: lookupError } = await admin
      .from("skills")
      .select("id, account_id, owner")
      .eq("slug", slug)
      .maybeSingle();

    if (lookupError) {
      return { ok: false, conflict: false, error: lookupError.message };
    }

    if (existing && existing.account_id === accountId && existing.owner === "user") {
      const { error } = await admin.from("skills").update(base).eq("id", existing.id);
      return error
        ? { ok: false, conflict: false, error: error.message }
        : { ok: true };
    }

    if (existing) {
      // Slug di un altro account o del catalogo ufficiale: non si tocca.
      return { ok: false, conflict: true, error: "slug already in use" };
    }

    const { error } = await admin.from("skills").insert({ ...base, slug });
    if (!error) return { ok: true };
    // 23505 = unique violation: può essere una corsa o lo slug scoped occupato.
    return { ok: false, conflict: error.code === "23505", error: error.message };
  }

  const primary = await attempt(skill.slug);
  if (primary.ok) {
    return { ok: true, slug: skill.slug, renamed: false };
  }
  if (!primary.conflict) {
    return { ok: false, error: primary.error };
  }

  const scoped = `${skill.slug}-${accountId.slice(0, 8)}`;
  const fallback = await attempt(scoped);
  if (fallback.ok) {
    return { ok: true, slug: scoped, renamed: true };
  }
  // Collisione rara anche sullo slug scoped: un suffisso casuale evita di
  // bloccare l'upload per un dettaglio che l'utente non può controllare.
  if (!fallback.conflict) {
    return { ok: false, error: fallback.error };
  }

  const random = `${scoped}-${crypto.randomUUID().slice(0, 8)}`;
  const last = await attempt(random);
  return last.ok
    ? { ok: true, slug: random, renamed: true }
    : { ok: false, error: last.error };
}
