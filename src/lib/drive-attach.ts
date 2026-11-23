/**
 * Logica pura del popup allegati Google Drive (/api/drive/files).
 * Vive fuori dalla route così è testabile senza il runtime Next.
 */

/** Esclude ciò che non ha contenuto allegabile (cartelle, form, shortcut). */
export const DRIVE_LIST_Q = [
  "trashed = false",
  "mimeType != 'application/vnd.google-apps.folder'",
  "mimeType != 'application/vnd.google-apps.form'",
  "mimeType != 'application/vnd.google-apps.shortcut'",
].join(" and ");

/**
 * Export MIME per i tipi nativi Google: `alt=media` su un Doc/Sheet dà 403,
 * l'export è l'unico modo legittimo di leggerne il contenuto.
 */
export const DRIVE_EXPORT_MIME: Record<string, string> = {
  "application/vnd.google-apps.document": "text/plain",
  "application/vnd.google-apps.spreadsheet": "text/csv",
  "application/vnd.google-apps.presentation": "text/plain",
  "application/vnd.google-apps.drawing": "image/png",
};

/**
 * Decide come allegare la risposta di Drive:
 * - testo → il File passa dal percorso `readAsText` di readDroppedFiles;
 * - data URL → immagini (percorso vision) o binari (stesso segnaposto del
 *   file scelto dal disco).
 *
 * `mimeType` è sempre senza parametri (charset): `isTextFile` nel client
 * riconosce `text/*` dal prefisso.
 */
export function classifyDriveContent(
  exportMime: string | null,
  contentType: string,
): { asText: boolean; mimeType: string } {
  const ct = contentType.split(";")[0].trim().toLowerCase();
  const textContent = ct.startsWith("text/") || ct === "application/json";
  const textExport = exportMime !== null && exportMime.startsWith("text/");
  if (textContent || textExport) {
    return { asText: true, mimeType: textContent ? ct : exportMime! };
  }
  return { asText: false, mimeType: ct || "application/octet-stream" };
}
