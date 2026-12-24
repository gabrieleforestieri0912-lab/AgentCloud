import { getAgentBySlug, localizeAgent } from "@/lib/agents";
import { CONNECTABLE_INTEGRATIONS } from "@/lib/integrations";
import type { CoreLocale } from "@/lib/i18n/constants";

export const OG_SIZE = { width: 1200, height: 630 };

type OgText = [title: string, subtitle: string];

const n = CONNECTABLE_INTEGRATIONS.filter((i) => i.available).length;

/** Testi delle immagini social. `home` vale per ogni pagina senza un testo suo. */
const OG_COPY: Record<string, Record<CoreLocale, OgText>> = {
  home: {
    en: ["Your online business, with an AI team", "It builds your website, reviews it, gives you ideas and works with your tools."],
    it: ["Il tuo business online, con un team AI", "Ti crea il sito, lo revisiona, ti dà idee e lavora con i tuoi strumenti."],
    de: ["Dein Online-Business, mit einem KI-Team", "Es baut deine Website, prüft sie, liefert Ideen und arbeitet mit deinen Tools."],
    es: ["Tu negocio online, con un equipo de IA", "Crea tu web, la revisa, te da ideas y trabaja con tus herramientas."],
    fr: ["Ton business en ligne, avec une équipe IA", "Elle crée ton site, le révise, te donne des idées et travaille avec tes outils."],
  },
  agents: {
    en: ["AI agents for your business", "Customer support, leads, sales, orders and marketing."],
    it: ["Agenti AI per il tuo business", "Assistenza clienti, contatti, vendite, ordini e marketing."],
    de: ["KI-Agenten für dein Business", "Kundenservice, Leads, Vertrieb, Bestellungen und Marketing."],
    es: ["Agentes IA para tu negocio", "Atención al cliente, contactos, ventas, pedidos y marketing."],
    fr: ["Agents IA pour ton business", "Service client, prospects, ventes, commandes et marketing."],
  },
  plans: {
    en: ["Plans and pricing", "Agents included in your plan. Free assistant, no card required."],
    it: ["Piani e prezzi", "Agenti inclusi nel piano. Assistente gratis, senza carta."],
    de: ["Pläne und Preise", "Agenten im Plan enthalten. Assistent kostenlos, ohne Karte."],
    es: ["Planes y precios", "Agentes incluidos en el plan. Asistente gratis, sin tarjeta."],
    fr: ["Forfaits et tarifs", "Agents inclus dans le forfait. Assistant gratuit, sans carte."],
  },
  integrations: {
    en: [`${n} integrations ready to use`, "Shopify, WooCommerce, Gmail, Google Sheets, Mailchimp and more."],
    it: [`${n} integrazioni pronte`, "Shopify, WooCommerce, Gmail, Google Sheets, Mailchimp e altre."],
    de: [`${n} fertige Integrationen`, "Shopify, WooCommerce, Gmail, Google Sheets, Mailchimp und mehr."],
    es: [`${n} integraciones listas`, "Shopify, WooCommerce, Gmail, Google Sheets, Mailchimp y más."],
    fr: [`${n} intégrations prêtes`, "Shopify, WooCommerce, Gmail, Google Sheets, Mailchimp et d'autres."],
  },
  faq: {
    en: ["Frequently asked questions", "Setup, integrations, pricing and security."],
    it: ["Domande frequenti", "Setup, integrazioni, prezzi e sicurezza."],
    de: ["Häufige Fragen", "Einrichtung, Integrationen, Preise und Sicherheit."],
    es: ["Preguntas frecuentes", "Configuración, integraciones, precios y seguridad."],
    fr: ["Questions fréquentes", "Configuration, intégrations, tarifs et sécurité."],
  },
  security: {
    en: ["Security and privacy", "Official OAuth access, data in the EU, every action logged."],
    it: ["Sicurezza e privacy", "Accesso OAuth ufficiale, dati in UE, ogni azione registrata."],
    de: ["Sicherheit und Datenschutz", "Offizieller OAuth-Zugriff, Daten in der EU, jede Aktion protokolliert."],
    es: ["Seguridad y privacidad", "Acceso OAuth oficial, datos en la UE, cada acción registrada."],
    fr: ["Sécurité et confidentialité", "Accès OAuth officiel, données dans l'UE, chaque action enregistrée."],
  },
  bundles: {
    en: ["AI agent bundles", "Several agents together, up to 30% off."],
    it: ["Pacchetti di agenti AI", "Più agenti insieme, fino al 30% in meno."],
    de: ["KI-Agenten-Pakete", "Mehrere Agenten zusammen, bis zu 30 % günstiger."],
    es: ["Paquetes de agentes IA", "Varios agentes juntos, hasta un 30 % menos."],
    fr: ["Packs d'agents IA", "Plusieurs agents ensemble, jusqu'à 30 % de moins."],
  },
};

/** Testo per la chiave di pagina ("plans", "agents/support-agent"); null se non esiste. */
export function ogCopy(key: string, locale: CoreLocale): OgText | null {
  if (Object.hasOwn(OG_COPY, key)) return OG_COPY[key][locale];
  const agent = key.startsWith("agents/") ? getAgentBySlug(key.slice("agents/".length)) : undefined;
  if (!agent) return null;
  const { name, description } = localizeAgent(agent, locale);
  return [name, description];
}
