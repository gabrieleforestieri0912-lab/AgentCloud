import type { Metadata } from "next";
import CreateStudio from "@/components/create/CreateStudio";
import { getLocale } from "@/lib/i18n/locale";
import { createCopy } from "@/lib/i18n/create";
import { pageSeo } from "@/lib/seo";

// Pagina /create: chat a sinistra, tela di lavoro a destra (tutto client).
// L'accesso è richiesto dal proxy (`isProtectedPage`).
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = createCopy(locale);
  return pageSeo({ title: copy.metaTitle, description: copy.metaDescription, path: "/create", locale });
}

export default function CreatePage() {
  return (
    <main className="min-h-dvh">
      <CreateStudio />
    </main>
  );
}
