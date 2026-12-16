import { ogImage, OG_SIZE } from "@/lib/og-image";

export const alt = "Agenti AI di AgentCloud";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Agenti AI per il tuo business", "Assistenza clienti, contatti, vendite, ordini e marketing.");
}
