import { ogImage, OG_SIZE } from "@/lib/og-image";
import { CONNECTABLE_INTEGRATIONS } from "@/lib/integrations";

export const alt = "Integrazioni di AgentCloud";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  const n = CONNECTABLE_INTEGRATIONS.filter((i) => i.available).length;
  return ogImage(`${n} integrazioni pronte`, "Shopify, WooCommerce, Gmail, Google Sheets, Mailchimp e altre.");
}
