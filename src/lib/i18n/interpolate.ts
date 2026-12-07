/**
 * Interpolazione dei segnaposto "{token}" nei testi dei dizionari.
 *
 * Modulo a parte, senza dipendenze: i client component lo importano senza
 * trascinare nel bundle i dizionari (vedi dictionaries.ts).
 */
export function t(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
