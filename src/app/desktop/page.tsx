import type { Metadata } from "next";
import AppClientPage from "@/components/AppClientPage";
import { getLocale } from "@/lib/i18n/locale";
import { getClientPage } from "@/lib/i18n/appClients";
import { pageSeo } from "@/lib/seo";
import { getDesktopRelease } from "@/lib/desktop-release";

/**
 * Pagina dedicata all'app desktop: perché scaricarla (confronto con il sito)
 * e, quando il workflow desktop-release ha pubblicato una release, i file da
 * scaricare. Finché non c'è, la pagina resta "in arrivo".
 */
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
 const locale = await getLocale();
 const content = getClientPage(locale, "desktop");
 return pageSeo({
 title: content.metaTitle,
 description: content.metaDescription,
 path: "/desktop",
 locale,
 });
}

export default async function DesktopPage() {
 const locale = await getLocale();
 // Ultima release firmata su GitHub (cache 10 minuti): se c'è, la pagina
 // mostra i download; altrimenti resta "in arrivo".
 const release = await getDesktopRelease();
 return (
 <AppClientPage slug="desktop" content={getClientPage(locale, "desktop")} release={release} />
 );
}
