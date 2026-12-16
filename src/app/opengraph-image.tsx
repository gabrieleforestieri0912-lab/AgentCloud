import { ogImage, OG_SIZE } from "@/lib/og-image";

export const alt = "AgentCloud: agenti AI per il tuo business";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Fai girare il tuo business con agenti AI", "Clienti, vendite, ordini e marketing: tu approvi, loro eseguono.");
}
