import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DecorPreviewClient from "./preview-client";

/**
 * Banco di prova locale delle decorazioni.
 *
 * Non esiste in produzione: con `NODE_ENV=production` la pagina risponde
 * 404, quindi la build la scarta. Serve solo a guardare i componenti in
 * `components/decor/` nei due temi prima di montarli nelle sezioni.
 */
export const metadata: Metadata = {
  title: "Decor preview",
  robots: { index: false, follow: false },
};

export default function DecorPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DecorPreviewClient />;
}
