/**
 * Destinazione delle vecchie pagine di connessione (/dashboard/integrations,
 * /dashboard/apps, /settings/connectors), confluite in /dashboard/connections.
 * Conserva i parametri di ritorno dei flussi OAuth già avviati.
 */
export const CONNECTIONS_PATH = "/dashboard/connections";

export function connectionsUrl(
  params: Record<string, string | string[] | undefined>,
  hash?: "apps" | "mcp",
): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") qs.set(key, value);
    else if (Array.isArray(value) && value[0] !== undefined) qs.set(key, value[0]);
  }
  const query = qs.toString();
  return `${CONNECTIONS_PATH}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
}
