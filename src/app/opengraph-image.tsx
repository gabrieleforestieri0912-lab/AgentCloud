import { ogImage, OG_SIZE } from "@/lib/og-image";

export const alt = "AgentCloud: agenti AI per negozi Shopify e WooCommerce";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Recupera i carrelli abbandonati del tuo store, in automatico", "Shopify e WooCommerce: agenti AI per il tuo store.");
}
