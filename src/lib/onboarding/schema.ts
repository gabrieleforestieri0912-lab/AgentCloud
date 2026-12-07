/**
 * Validazione dell'input del setup guidato — modulo PURO (equivalente zod).
 *
 * Perché esiste: il body arriva da /api/user/setup e NON dobbiamo fidarci.
 * Zod non è tra le dipendenze del progetto e aggiungerlo solo per questo
 * endpoint peserebbe nel bundle per niente: le funzioni qui sotto fanno la
 * stessa cosa (normalizza o scarta) in tipi TS, riutilizzati anche dal client
 * per non avere due regole diverse.
 *
 * Convenzione: `normalizePatch` non lancia MAI — scarta i valori invalidi e
 * ritorna solo ciò che è corretto. Un input malefformo produce quindi un
 * merge parziale, mai un 500: è il comportamento richiesto ("l'utente non
 * perde mai le risposte già date").
 */

import {
  BUSINESS_TYPES,
  FREE_TEXT_MAX,
  GOALS,
  LANGUAGES,
  NAME_MAX,
  OCCUPATIONS,
  ROLES,
  STUDY_LEVELS,
  TEAM_SIZES,
  TOOL_IDS,
  WEEKLY_HOURS,
  normalizeTone,
  type OnboardingPatch,
} from "./constants";

/** "Cosa ti ruba più tempo": una frase o due, non un tema. */
export const PAIN_POINT_MAX = 300;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : null;
}

/** Lista di string piccole (goal/tool): dedup, solo valori conosciuti, tetto
 *  difensivo (GOALS_MAX element + margine per tools). */
function cleanList(value: unknown, allowed: readonly string[], max: number): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || !allowed.includes(item)) continue;
    if (!out.includes(item)) out.push(item);
    if (out.length >= max) break;
  }
  return out;
}

const PATCH_KEYS = [
  "displayName",
  "occupation",
  "occupationOther",
  "role",
  "roleOther",
  "studyLevel",
  "studyArea",
  "businessType",
  "businessTypeOther",
  "businessName",
  "teamSize",
  "weeklyHours",
  "painPoint",
  "goals",
  "tools",
  "tone",
  "language",
  "defaultAgentSlug",
] as const;

export type PatchKey = (typeof PATCH_KEYS)[number];

/**
 * Normalizza un patch: chiavi sconosciute scartate, valori puliti o di fait.
 * `defaultAgentSlug` ammette stringhe libere (slug dell'agente: la validità
 * *reale* la verifica l'API col catalogo runtime, qui ci protegge solo da
 * attacchi di lunghezza/garbage).
 */
export function normalizePatch(input: unknown): OnboardingPatch {
  if (!isObject(input)) return {};
  const out: OnboardingPatch = {};

  const displayName = cleanText(input.displayName, NAME_MAX);
  if (displayName !== null) out.displayName = displayName;

  const occupation = oneOf(input.occupation, OCCUPATIONS);
  if (occupation) out.occupation = occupation;

  const occupationOther = cleanText(input.occupationOther, FREE_TEXT_MAX);
  if (occupationOther !== null) out.occupationOther = occupationOther;

  const role = oneOf(input.role, ROLES);
  if (role) out.role = role;
  // "Altro" non è tra i ROLES fissi: vive nel campo libero, senza `role`.
  if (!role) {
    const roleOther = cleanText(input.roleOther, FREE_TEXT_MAX);
    if (roleOther !== null) out.roleOther = roleOther;
  }

  const studyLevel = oneOf(input.studyLevel, STUDY_LEVELS);
  if (studyLevel) out.studyLevel = studyLevel;

  const studyArea = cleanText(input.studyArea, FREE_TEXT_MAX);
  if (studyArea !== null) out.studyArea = studyArea;

  // Una lista vuota è una risposta ("nessuno di questi"): si salva anche lei.
  if (Array.isArray(input.goals)) {
    out.goals = cleanList(input.goals, GOALS, 3) as OnboardingPatch["goals"];
  }

  if (Array.isArray(input.tools)) {
    out.tools = cleanList(input.tools, TOOL_IDS, TOOL_IDS.length) as OnboardingPatch["tools"];
  }

  const businessType = oneOf(input.businessType, BUSINESS_TYPES);
  if (businessType) out.businessType = businessType;

  const businessTypeOther = cleanText(input.businessTypeOther, FREE_TEXT_MAX);
  if (businessTypeOther !== null) out.businessTypeOther = businessTypeOther;

  const businessName = cleanText(input.businessName, NAME_MAX);
  if (businessName !== null) out.businessName = businessName;

  const teamSize = oneOf(input.teamSize, TEAM_SIZES);
  if (teamSize) out.teamSize = teamSize;

  const weeklyHours = oneOf(input.weeklyHours, WEEKLY_HOURS);
  if (weeklyHours) out.weeklyHours = weeklyHours;

  const painPoint = cleanText(input.painPoint, PAIN_POINT_MAX);
  if (painPoint !== null) out.painPoint = painPoint;

  // Accetta anche i toni salvati nel formato precedente.
  const tone = normalizeTone(input.tone);
  if (tone) out.tone = tone;

  const language = oneOf(input.language, LANGUAGES);
  if (language) out.language = language;

  const defaultAgentSlug = cleanText(input.defaultAgentSlug, FREE_TEXT_MAX);
  if (defaultAgentSlug !== null) out.defaultAgentSlug = defaultAgentSlug;

  return out;
}

/** Le chiavi di patch realmente valide (serve alla risposta API per dire cosa
 *  è stato accettato). */
export function patchKeys(patch: OnboardingPatch): PatchKey[] {
  return PATCH_KEYS.filter((key) => key in patch);
}
