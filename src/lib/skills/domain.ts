/**
 * Contratto di dominio delle Competenze (Fase 1).
 *
 * Perché esiste: `owner` era l'unica informazione di provenienza di una skill
 * (`official | community | user`). Con la separazione Agents / Skills /
 * Plugins-connectors servono tre cose distinte:
 *
 * - **scope**: chi può vedere e usare la skill (catalogo, tenant, account);
 * - **status**: se la skill è attiva o è una bozza/archivio;
 * - **account_id**: il confine di isolamento, che esisteva già.
 *
 * Il modulo è puro: nessun accesso al DB, nessuna dipendenza da Next. Le route
 * e il runtime lo usano per decidere, e la decisione resta testabile in
 * isolamento.
 *
 * Nota su `tenant`: in Fase 1 non esiste ancora una tabella `tenants`. Il
 * confine reale è `account_id` (in `tenant_integrations`, `tenant_id` è
 * `auth.uid()::text`). Per questo una skill `tenant` è trattata come privata
 * finché non arriverà una colonna di appartenenza condivisa: meglio negare
 * l'accesso che allargarlo per errore.
 */

/** Scope di una skill. `tenant` è riservato alla condivisione multi-account. */
export const SKILL_SCOPES = ["official", "tenant", "user"] as const;
export type SkillScope = (typeof SKILL_SCOPES)[number];

/** Stato editoriale. Una skill non pubblicata non deve arrivare agli agenti. */
export const SKILL_STATUSES = ["draft", "published", "archived"] as const;
export type SkillStatus = (typeof SKILL_STATUSES)[number];

/** Campi minimi di una riga `skills` che servono a decidere la visibilità. */
export type SkillVisibilityRow = {
  scope?: string | null;
  owner?: string | null;
  account_id?: string | null;
};

export function isSkillScope(value: unknown): value is SkillScope {
  return (
    typeof value === "string" &&
    (SKILL_SCOPES as readonly string[]).includes(value)
  );
}

export function isSkillStatus(value: unknown): value is SkillStatus {
  return (
    typeof value === "string" &&
    (SKILL_STATUSES as readonly string[]).includes(value)
  );
}

/**
 * Traduce il vecchio `owner` nello scope nuovo.
 *
 * `community` diventa `official`: nel catalogo attuale le skill della community
 * sono pubbliche esattamente come le ufficiali. Se in futuro la community avrà
 * una revisione, lo scope dedicato si aggiunge qui e nel CHECK del DB.
 */
export function scopeFromOwner(owner: string | null | undefined): SkillScope {
  return owner === "user" ? "user" : "official";
}

/**
 * Una riga è pubblicata?
 *
 * `null`/`undefined` significa "riga creata prima della migration": non
 * possiamo trattarla come bozza, altrimenti tutte le skill esistenti
 * sparirebbero dagli agenti al primo deploy.
 */
export function isPublished(status: string | null | undefined): boolean {
  return status == null || status === "published";
}

/**
 * La skill è leggibile da questo account?
 *
 * `official` è pubblica. `tenant` e `user` richiedono lo stesso `account_id`:
 * finché non esiste un tenant condiviso, allargare la lettura sarebbe un buco.
 */
export function canReadSkill(
  row: SkillVisibilityRow,
  viewerAccountId: string | null,
): boolean {
  const scope = isSkillScope(row.scope) ? row.scope : scopeFromOwner(row.owner);
  if (scope === "official") return true;
  return Boolean(viewerAccountId) && row.account_id === viewerAccountId;
}

/**
 * L'account può modificare la skill?
 *
 * Solo le proprie skill `user`. Le skill ufficiali si cambiano dal catalogo
 * (seed), non da una richiesta autenticata.
 */
export function canWriteSkill(
  row: SkillVisibilityRow,
  viewerAccountId: string | null,
): boolean {
  const scope = isSkillScope(row.scope) ? row.scope : scopeFromOwner(row.owner);
  return (
    scope === "user" &&
    Boolean(viewerAccountId) &&
    row.account_id === viewerAccountId
  );
}
