import type { Metadata } from "next";
import { getLocale } from "@/lib/i18n/locale";
import { pageSeo } from "@/lib/seo";
import ConnectorsClient from "./ConnectorsClient";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageSeo({
    title: "Connettori",
    description: "Collega i tuoi servizi a AgentCloud.",
    path: "/settings/connectors",
    locale,
  });
}

export default function ConnectorsPage() {
  return <ConnectorsClient />;
}
